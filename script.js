let selectedFile = null;

const uploadBox = document.getElementById("uploadBox");
const fileInput = document.getElementById("fileInput");
const preview = document.getElementById("preview");
const analyzeBtn = document.getElementById("analyzeBtn");

document.getElementById("uploadBtn").addEventListener("click", () => {
    document.getElementById("fileInput").click();
});
// CLICK BOX
uploadBox.addEventListener("click", () => {
    fileInput.click();
});

// FILE SELECT
fileInput.addEventListener("change", (e) => {
    selectedFile = e.target.files[0];
    showPreview(selectedFile);
});

// SHOW PREVIEW
function showPreview(file){
    if(!file) return;

    preview.innerHTML = `<img src="${URL.createObjectURL(file)}">`;

    uploadBox.classList.add("has-image");

    analyzeBtn.classList.remove("hidden");
}

// CAMERA
let video = document.getElementById("video");
let stream = null;

async function startCamera(){
    try{
        video.classList.remove("hidden");

        stream = await navigator.mediaDevices.getUserMedia({ video: true });

        video.srcObject = stream;

    }catch{
        alert("Camera not working");
    }
}

function capture(){
    if(!video.srcObject) return;

    let canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    let ctx = canvas.getContext("2d");
    ctx.drawImage(video,0,0);

    canvas.toBlob(blob=>{
        selectedFile = new File([blob],"capture.jpg");
        showPreview(selectedFile);

        if(stream){
            stream.getTracks().forEach(t=>t.stop());
        }

        video.srcObject = null;
    });
}

// ANALYZE
analyzeBtn.addEventListener("click", async () => {

    if(!selectedFile) return;

    let formData = new FormData();
    formData.append("file", selectedFile);

    let res = await fetch("/predict", {
        method: "POST",
        body: formData
    });

    let data = await res.json();

    document.getElementById("defaultState").classList.add("hidden");
    document.getElementById("resultContent").classList.remove("hidden");

    let info = data.info;

    document.getElementById("prediction").innerText = data.prediction;
    document.getElementById("confidence").innerText =
        "AI Confidence: " + data.confidence + "%";

    document.getElementById("progress").style.width =
        data.confidence + "%";

    document.getElementById("severity").innerText =
        info.severity + " Severity";

    document.getElementById("pathogen").innerText = info.pathogen;
    document.getElementById("spread").innerText = info.spread;
    document.getElementById("season").innerText = info.season;
    document.getElementById("impact").innerText = info.impact;
    document.getElementById("symptoms").innerText = info.symptoms;

    let list = document.getElementById("treatment");
    list.innerHTML = "";

    info.treatment.forEach(item => {
        let li = document.createElement("li");
        li.innerText = item;
        list.appendChild(li);
    });

});