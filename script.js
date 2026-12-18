const form = document.getElementById("plantForm");
const plantList = document.getElementById("plantList");
const searchPlant = document.getElementById("searchPlant");

let plants = [];

try {
    plants = JSON.parse(localStorage.getItem("plantCareData")) || [];
} catch (error) {
    plants = [];
}

// Get today's date
function todayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Add days to a date
function addDays(date, days) {
    const result = new Date(date + "T00:00:00");
    result.setDate(result.getDate() + Number(days));

    const year = result.getFullYear();
    const month = String(result.getMonth() + 1).padStart(2, "0");
    const day = String(result.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Format date
function formatDate(date) {
    if (!date) return "Not available";

    const parts = date.split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Check if reminder is due
function isDue(date) {
    return date <= todayDate();
}

// Escape user-entered text before displaying it
function safeText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Save plants
function savePlants() {
    localStorage.setItem("plantCareData", JSON.stringify(plants));
}

// Add new plant
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("plantName").value.trim();
    const type = document.getElementById("plantType").value.trim();
    const water = Number(document.getElementById("waterFrequency").value);
    const lastWatered = document.getElementById("lastWatered").value;
    const fertilizer = Number(
        document.getElementById("fertilizerFrequency").value
    );
    const lastFertilized = document.getElementById("lastFertilized").value;

    if (!name || !type || water < 1 || fertilizer < 1 ||
        !Number.isInteger(water) || !Number.isInteger(fertilizer) ||
        !lastWatered || !lastFertilized) {
        alert("Please enter all plant details correctly.");
        return;
    }

    if (lastWatered > todayDate() || lastFertilized > todayDate()) {
        alert("Dates cannot be in the future.");
        return;
    }

    const plant = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: name,
        type: type,
        waterFrequency: water,
        lastWatered: lastWatered,
        fertilizerFrequency: fertilizer,
        lastFertilized: lastFertilized
    };

    plants.push(plant);

    savePlants();
    form.reset();

    displayPlants();
    alert("Plant added successfully! 🌱");

    document.getElementById("fertilizerFrequency").value = 30;
});

// Display plants
function displayPlants() {
    const search = searchPlant.value.toLowerCase().trim();

    const filteredPlants = plants.filter(plant =>
        plant.name.toLowerCase().includes(search) ||
        plant.type.toLowerCase().includes(search)
    );

    plantList.innerHTML = "";

    if (filteredPlants.length === 0) {
        plantList.innerHTML =
            '<p class="empty-message">No plants found. Add a plant to get started! 🌱</p>';
    }

    filteredPlants.forEach(plant => {
        const nextWatering = addDays(
            plant.lastWatered,
            plant.waterFrequency
        );

        const nextFertilizing = addDays(
            plant.lastFertilized,
            plant.fertilizerFrequency
        );

        const waterStatus = isDue(nextWatering)
            ? "⚠️ Watering Due"
            : "✅ Watering Scheduled";

        const fertilizerStatus = isDue(nextFertilizing)
            ? "⚠️ Fertilizer Due"
            : "✅ Fertilizer Scheduled";

        const card = document.createElement("div");
        card.className = "plant-card";

        card.innerHTML = `
            <h3>🌿 ${safeText(plant.name)}</h3>

            <p><strong>Plant Type:</strong> ${safeText(plant.type)}</p>

            <p><strong>Watering Frequency:</strong>
            Every ${plant.waterFrequency} days</p>

            <p><strong>Last Watered:</strong>
            ${formatDate(plant.lastWatered)}</p>

            <p><strong>Next Watering:</strong>
            ${formatDate(nextWatering)}</p>

            <p>${waterStatus}</p>

            <p><strong>Fertilizer Frequency:</strong>
            Every ${plant.fertilizerFrequency} days</p>

            <p><strong>Last Fertilized:</strong>
            ${formatDate(plant.lastFertilized)}</p>

            <p><strong>Next Fertilizing:</strong>
            ${formatDate(nextFertilizing)}</p>

            <p>${fertilizerStatus}</p>

            <button class="done-btn" data-action="water"
                data-id="${plant.id}">
                💧 Mark Watered
            </button>

            <button class="done-btn" data-action="fertilize"
                data-id="${plant.id}">
                🌻 Mark Fertilized
            </button>

            <br>

            <button class="delete-btn" data-action="delete"
                data-id="${plant.id}">
                Delete Plant
            </button>
        `;

        plantList.appendChild(card);
    });

    updateStatistics();
    updateReminders();
}

// Handle plant buttons
plantList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const plant = plants.find(item => item.id === id);

    if (!plant) return;

    if (action === "delete") {
        if (confirm("Are you sure you want to delete this plant?")) {
            plants = plants.filter(item => item.id !== id);
            savePlants();
            displayPlants();
        }
    }

    if (action === "water") {
        plant.lastWatered = todayDate();
        savePlants();
        displayPlants();
        alert("Watering date updated! 💧");
    }

    if (action === "fertilize") {
        plant.lastFertilized = todayDate();
        savePlants();
        displayPlants();
        alert("Fertilizer date updated! 🌻");
    }
});

// Search plants
searchPlant.addEventListener("input", displayPlants);

// Update statistics
function updateStatistics() {
    const wateringDue = plants.filter(plant =>
        isDue(addDays(plant.lastWatered, plant.waterFrequency))
    ).length;

    const fertilizerDue = plants.filter(plant =>
        isDue(addDays(plant.lastFertilized, plant.fertilizerFrequency))
    ).length;

    document.getElementById("totalPlants").textContent = plants.length;
    document.getElementById("waterCount").textContent = wateringDue;
    document.getElementById("fertilizerCount").textContent = fertilizerDue;
}

// Update reminders
function updateReminders() {
    const wateringBox = document.getElementById("wateringReminders");
    const fertilizerBox = document.getElementById("fertilizerReminders");

    const waterDue = plants.filter(plant =>
        isDue(addDays(plant.lastWatered, plant.waterFrequency))
    );

    const fertilizerDue = plants.filter(plant =>
        isDue(addDays(plant.lastFertilized, plant.fertilizerFrequency))
    );

    if (waterDue.length === 0) {
        wateringBox.innerHTML =
            '<p class="reminder-item">No watering due today. Your plants are on schedule! 🌱</p>';
    } else {
        wateringBox.innerHTML = waterDue.map(plant => `
            <div class="reminder-item">
                💧 <strong>${safeText(plant.name)}</strong><br>
                Watering is due.
            </div>
        `).join("");
    }

    if (fertilizerDue.length === 0) {
        fertilizerBox.innerHTML =
            '<p class="reminder-item">No fertilizer due today. 🌻</p>';
    } else {
        fertilizerBox.innerHTML = fertilizerDue.map(plant => `
            <div class="reminder-item">
                🌻 <strong>${safeText(plant.name)}</strong><br>
                Fertilizer is due.
            </div>
        `).join("");
    }
}

// Load saved plants when page opens
displayPlants();