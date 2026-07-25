const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const scanBtn = document.getElementById("scanBtn");

navigator.mediaDevices.getUserMedia({
    video:{
        facingMode:"environment"
    }
})
.then(stream=>{
    video.srcObject = stream;
})
.catch(err=>{
    alert("Unable to access camera.");
    console.error(err);
});

scanBtn.addEventListener("click",()=>{

    const context = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video,0,0);

    const image = canvas.toDataURL("image/jpeg");

    console.log(image);

    // Gemini API will go here later.

    document.getElementById("itemName").textContent="Scanning...";
    document.getElementById("itemValue").textContent="...";
    document.getElementById("confidence").textContent="...";
});