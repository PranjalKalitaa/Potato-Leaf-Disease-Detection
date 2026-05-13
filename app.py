import os
import numpy as np
import tensorflow as tf
from flask import Flask, render_template, request, jsonify
from tensorflow.keras.models import load_model

app = Flask(__name__)

model = load_model("model/final_model")

classes = ["Early Blight", "Healthy", "Late Blight", "Not a Plant"]

UPLOAD_FOLDER = "static/uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def get_disease_info(label):
    data = {
        "Early Blight": {
            "severity": "Moderate",
            "pathogen": "Alternaria solani",
            "spread": "Slow–Moderate",
            "season": "Warm, humid",
            "impact": "5–30% loss",
            "symptoms": "Brown spots with rings",
            "treatment": ["Use Mancozeb", "Remove infected leaves"]
        },
        "Late Blight": {
            "severity": "Severe",
            "pathogen": "Phytophthora infestans",
            "spread": "Fast",
            "season": "Cool & wet",
            "impact": "Up to 100%",
            "symptoms": "Dark lesions",
            "treatment": ["Use Metalaxyl", "Avoid wet leaves"]
        },
        "Healthy": {
            "severity": "Low",
            "pathogen": "None",
            "spread": "N/A",
            "season": "All",
            "impact": "0%",
            "symptoms": "Green leaves",
            "treatment": ["Regular monitoring", "Use fertilizer"]
        },
        "Not a Plant": {
            "severity": "N/A",
            "pathogen": "N/A",
            "spread": "N/A",
            "season": "N/A",
            "impact": "N/A",
            "symptoms": "Not a plant",
            "treatment": ["Upload correct image"]
        }
    }
    return data[label]


def predict_image(path):
    from PIL import Image

    img = Image.open(path).convert("RGB")
    img = img.resize((224,224))

    img_array = np.array(img, dtype=np.float32)/255.0
    img_array = np.expand_dims(img_array, axis=0)

    infer = model.signatures["serving_default"]
    pred = infer(tf.constant(img_array))
    output = list(pred.values())[0].numpy()

    confidence = float(np.max(output))
    label = classes[np.argmax(output)]

    if confidence < 0.6:
        label = "Not a Plant"

    return label, confidence


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    file = request.files["file"]

    path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(path)

    label, confidence = predict_image(path)
    info = get_disease_info(label)

    return jsonify({
        "prediction": label,
        "confidence": round(confidence*100,2),
        "info": info
    })


if __name__ == "__main__":
    app.run(debug=True)