document.addEventListener('DOMContentLoaded', () => {
  const video = document.getElementById('video');
  const statusText = document.getElementById('status');

  // Load face-api models
  Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
    faceapi.nets.faceExpressionNet.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/')
  ]).then(startVideo);

  // Start the webcam
  function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        console.log("✅ Camera started");
        video.srcObject = stream;
      })
      .catch((err) => console.error("❌ Camera error:", err));
  }

  // Detect emotions and change background wallpaper
  video.addEventListener('play', () => {
  const interval = setInterval(async () => {
    const detections = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    if (detections && detections.expressions) {
      const mood = Object.entries(detections.expressions)
        .sort((a, b) => b[1] - a[1])[0][0]; // strongest expression
      console.log("😀 Mood:", mood);
      statusText.innerText = `Mood detected: ${mood}`;

      // Mood-based wallpapers
      const moodWallpapers = {
        happy: {
          
          image: ".vscode/happy.jpg",
          emoji: "😊"
        },
        sad: {
          
          image: "sad.jpg",
          emoji: "😢"
        },
        angry: {
          
          image: "angry.jpg",
          emoji: "😠"
        },
        neutral: {
          
          image: "natural.jpg",
          emoji: "😐"
        },
        surprised: {
    
          image: "surprise.jpg",
          emoji: "😲"
        },
      };

      // Default wallpaper if mood not listed
      const defaultWallpaper = {
        color: "#ffffff",
        image: "defautl.jpg",
        emoji: "🤞"
      };

      const wallpaper = moodWallpapers[mood] || defaultWallpaper;

      // Set background color and image
      document.body.style.backgroundColor = wallpaper.color;
      document.body.style.backgroundImage = `url('${wallpaper.image}')`;
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundRepeat = "no-repeat";

      // Show emoji in status
      statusText.innerText = `Mood detected: ${mood} ${wallpaper.emoji}`;
    } else {
      statusText.innerText = "Detecting mood...";
    }
  }, 1000); // every 1 second
  });
});
