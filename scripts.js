const themeToggle = document.querySelector(".theme-toggle");
const promptbtn = document.querySelector(".promtbtn");
const promptinput = document.querySelector("#promptinput");
const promptform = document.querySelector(".promtform");
const modelselect = document.querySelector(".modelselect");
const imagecount = document.querySelector(".imagecount");
const aspectratio = document.querySelector(".aspectratio");
const gridgallery = document.querySelector(".gallery-grid");
const generatebtn = document.querySelector(".generatebtn");

const examplePrompts = [
  "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
  "An underwater kingdom with merpeople and glowing coral buildings",
  "A floating island with waterfalls pouring into clouds below",
  "A witch's cottage in fall with magic herbs in the garden",
  "A robot painting in a sunny studio with art supplies around it",
  "A magical library with floating glowing books and spiral staircases",
  "A Japanese shrine during cherry blossom season with lanterns and misty mountains",
  "A cosmic beach with glowing sand and an aurora in the night sky",
  "A medieval marketplace with colorful tents and street performers",
  "A cyberpunk city with neon signs and flying cars at night",
  "A peaceful bamboo forest with a hidden ancient temple",
  "A giant turtle carrying a village on its back in the ocean",
];

// Theme toggle
const toggleTheme = () => {
    const isLightTheme = document.body.classList.toggle("light-theme");

    themeToggle.querySelector("i").className =
        isLightTheme ? "fa-solid fa-moon" : "fa-solid fa-sun";
};

// calculate width/height based on chosen ratio
const getImageDimensions = (aspectRatio, baseSize = 512) => {
    const [width, height] = aspectRatio.split("/").map(Number);
    const scaleFactor = baseSize / Math.sqrt(width * height);

    let calculatedWidth = Math.round(width * scaleFactor);
    let calculatedHeight = Math.round(height * scaleFactor);

    // Ensure dimensions are multiples of 16 (AI model requirements)
    calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
    calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

    return {
        width: calculatedWidth,
        height: calculatedHeight
    };
};

// adding the output image
const updateImgCard = (imgIndex, imgUrl) => {
    const imgCard = document.getElementById(`img-card-${imgIndex}`);
    if (!imgCard) return;

    imgCard.classList.remove("loading");
    imgCard.innerHTML = `
    <img src="${imgUrl}" class="result-img" />
    <div class="image-overlay">
        <a href="${imgUrl}" class="img-download-btn" download="${Date.now()}.png">
            <i class="fa-solid fa-download"></i>
        </a>
    </div>
`;
};

const generateImage = async (selectedModel, imageCount, selectedAspectRatio, prompt) => {
    const { width, height } = getImageDimensions(selectedAspectRatio);
    generatebtn.setAttribute("disabled", "true"); // Disabel the generate button if request is still being processed

    // create array of image generation promises
    const imagePromises = Array.from({ length: imageCount }, async (_allFilter, i) => {
        //send request to AI model API
        try {
            const response = await fetch(
                `http://localhost:3000/generate`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        prompt,
                        model: selectedModel
                    })
                }
            );

            const contentType = response.headers.get("content-type");

            if (contentType.includes("application/json")) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Generation failed");
            }

            const imageBuffer = await response.blob();
            updateImgCard(i, URL.createObjectURL(imageBuffer));
        }
        catch (error) {
            console.log(error);
            const imgCard = document.getElementById(`img-card-${i}`);
            imgCard.classList.replace("loading", "error");
            imgCard.querySelector(".status-text").textContent =
                "Generation failed! Check console for more details.";
        }
    });

    await Promise.allSettled(imagePromises);
    generatebtn.removeAttribute("disabled");
};

// Create loading cards
const genimage = (selectedModel, imageCount, selectedAspectRatio, prompt) => {
    gridgallery.innerHTML = "";

    for (let i = 0; i < imageCount; i++) {
        gridgallery.innerHTML += `
        <div id="img-card-${i}" class="img-card loading img-card-${i}" style="aspect-ratio: ${selectedAspectRatio}">
            <div class="status-container">
                <div class="spinner"></div>
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p class="status-text">Generating...</p>
            </div>
        </div>`;
    }

    generateImage(selectedModel, imageCount, selectedAspectRatio, prompt);
};

// Form submit
const formsubmit = (e) => {
    e.preventDefault();

    const selectedModel = modelselect.value;
    const imageCount = parseInt(imagecount.value);
    const selectedAspectRatio = aspectratio.value || "1/1";
    const prompt = promptinput.value;

    genimage(selectedModel, imageCount, selectedAspectRatio, prompt);
};

// Event listeners
themeToggle.addEventListener("click", toggleTheme);

promptbtn.addEventListener("click", () => {
    const randomprompt =
        examplePrompts[Math.floor(Math.random() * examplePrompts.length)];

    promptinput.value = randomprompt;
    promptinput.focus();
});

promptform.addEventListener("submit", formsubmit);