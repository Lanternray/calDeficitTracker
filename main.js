document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle.querySelector(".theme-icon");
  const themeLabel = themeToggle.querySelector(".theme-toggle-label");
  const savedTheme = localStorage.getItem("calorieTrackerTheme");

  function setTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeLabel.textContent = isDark ? "Light" : "Dark";
    localStorage.setItem("calorieTrackerTheme", isDark ? "dark" : "light");
  }

  setTheme(savedTheme === "light" ? "light" : "dark");
  themeToggle.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  const addListBtn = document.getElementById("addListBtn");
  const inputDescrip = document.getElementById("inputDescrip");
  const inputAmount = document.getElementById("inputAmount");
  const inputProtein = document.getElementById("inputProtein");
  const inputSaturatedFat = document.getElementById("inputSaturatedFat");
  const inputBMR = document.getElementById("inputBMR");
  const inputNEAT = document.getElementById("inputNEAT");
  const entriesList = document.querySelector(".entries-list ul");
  const quickAddBtn = document.getElementById("quickAddBtn");
  const quickAddModal = document.getElementById("quickAddModal");
  const quickAddClose = document.getElementById("quickAddClose");
  const quickAddItems = document.getElementById("quickAddItems");
  const quickAddForm = document.getElementById("quickAddForm");
  const quickAddName = document.getElementById("quickAddName");
  const quickAddCalories = document.getElementById("quickAddCalories");
  const quickAddProtein = document.getElementById("quickAddProtein");
  const quickAddFat = document.getElementById("quickAddFat");
  const statusDisplay = document.querySelector(".status");
  const statusValue = document.querySelector(".status-value");
  const progressCaption = document.getElementById("progressCaption");
  const proteinCount = document.getElementById("proteinCount");
  const saturatedFatCount = document.getElementById("saturatedFatCount");


  const histAddBtn = document.getElementById("histAddBtn");
  const histDate = document.getElementById("histDate");
  const histAmount = document.getElementById("histAmount");
  const histEntries = document.querySelector(".histEntries");
  const histResetBtn = document.getElementById("histResetBtn");

  const saveBtn = document.getElementById("saveBtn");

  const tefCount = document.getElementById("tefCount");
  const intakeCount = document.getElementById("intakeCount");

  let totalCalories = 0;
  let proteinTotal = 0;
  let saturatedFatTotal = 0;
  let entries = [];
  let historyEntries = [];
  let nextEntryId = 1;
  let nextHistoryId = 1;
  let quickAddEntries = [];

  try {
    const savedQuickAddEntries = JSON.parse(localStorage.getItem("calorieTrackerQuickAdd") || "[]");
    if (Array.isArray(savedQuickAddEntries)) quickAddEntries = savedQuickAddEntries;
  } catch (error) {
    quickAddEntries = [];
  }

  function renderQuickAddEntries() {
    quickAddItems.innerHTML = "";
    if (quickAddEntries.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "quick-add-empty";
      emptyMessage.textContent = "No saved entries yet. Add one below.";
      quickAddItems.appendChild(emptyMessage);
      return;
    }

    quickAddEntries.forEach((preset, index) => {
      const item = document.createElement("div");
      item.className = "quick-add-item";
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "quick-add-item-select";
      const presetName = document.createElement("span");
      presetName.className = "quick-add-item-name";
      presetName.textContent = preset.name;
      const presetDetails = document.createElement("span");
      presetDetails.className = "quick-add-item-details";
      presetDetails.textContent = `${preset.calories} cal · ${preset.protein || 0}g protein · ${preset.fat || 0}g sat fat`;
      addButton.append(presetName, presetDetails);
      addButton.addEventListener("click", () => {
        inputDescrip.value = preset.name;
        inputAmount.value = preset.calories;
        inputProtein.value = preset.protein || "";
        inputSaturatedFat.value = preset.fat || "";
        addListBtn.click();
        closeQuickAdd();
      });

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "quick-add-item-remove";
      removeButton.textContent = "Remove";
      removeButton.setAttribute("aria-label", `Remove ${preset.name} from Quick Add`);
      removeButton.addEventListener("click", () => {
        quickAddEntries.splice(index, 1);
        localStorage.setItem("calorieTrackerQuickAdd", JSON.stringify(quickAddEntries));
        renderQuickAddEntries();
      });

      item.append(addButton, removeButton);
      quickAddItems.appendChild(item);
    });
  }

  function openQuickAdd() {
    quickAddModal.hidden = false;
    quickAddBtn.setAttribute("aria-expanded", "true");
    quickAddName.focus();
  }

  function closeQuickAdd() {
    quickAddModal.hidden = true;
    quickAddBtn.setAttribute("aria-expanded", "false");
    quickAddBtn.focus();
  }

  quickAddBtn.addEventListener("click", openQuickAdd);
  quickAddClose.addEventListener("click", closeQuickAdd);
  quickAddModal.addEventListener("click", event => {
    if (event.target === quickAddModal) closeQuickAdd();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !quickAddModal.hidden) closeQuickAdd();
  });
  quickAddForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = quickAddName.value.trim();
    const calories = parseFloat(quickAddCalories.value);
    const protein = parseFloat(quickAddProtein.value) || 0;
    const fat = parseFloat(quickAddFat.value) || 0;
    if (!name || !Number.isFinite(calories) || calories < 0 || protein < 0 || fat < 0) return;

    quickAddEntries.push({ name, calories, protein, fat });
    localStorage.setItem("calorieTrackerQuickAdd", JSON.stringify(quickAddEntries));
    renderQuickAddEntries();
    quickAddForm.reset();
    quickAddName.focus();
  });
  renderQuickAddEntries();

  const bmrMessageBox = document.querySelector(".bmr-message-box");

  // Tooltip for showing the recorded time of an entry when it is clicked
  const timeTooltip = document.createElement("div");
  timeTooltip.className = "entry-time-tooltip";
  document.body.appendChild(timeTooltip);

  function formatCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const meridiem = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes}:${seconds} ${meridiem}`;
  }

  function showTimeTooltip(event, time, saturatedFat, protein) {
    let text = `Added at ${time}`;
    if (protein && protein > 0) {
      text += `\nProtein: ${protein}g`;
    }
    if (saturatedFat && saturatedFat > 0) {
      text += `\nSat Fat: ${saturatedFat}g`;
    }
    timeTooltip.textContent = text;
    timeTooltip.style.display = "block";

    const offset = 14;
    let left = event.clientX + offset;
    let top = event.clientY + offset;
    const rect = timeTooltip.getBoundingClientRect();
    // Keep the tooltip on screen when near the viewport edges
    if (left + rect.width > window.innerWidth) left = event.clientX - rect.width - offset;
    if (top + rect.height > window.innerHeight) top = event.clientY - rect.height - offset;
    if (left < 0) left = 0;
    if (top < 0) top = 0;
    timeTooltip.style.left = `${left}px`;
    timeTooltip.style.top = `${top}px`;
  }

  function hideTimeTooltip() {
    timeTooltip.style.display = "none";
  }

  // Hide the tooltip when clicking anywhere outside an entry that triggers it
  // (entry clicks show the tooltip, so they must not immediately hide it)
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".entries-list li")) hideTimeTooltip();
  });
  // Hide the tooltip when scrolling (capture catches scrolls on any element)
  document.addEventListener("scroll", hideTimeTooltip, true);
  window.addEventListener("scroll", hideTimeTooltip);

  function updateBmrMessage() {
    const bmrEntry = entries.find(e => e.description.toUpperCase() === "BMR");
    if (bmrEntry) {
      const intakeCount = parseInt(document.getElementById("intakeCount").textContent, 10) || 0;
      const target = Math.max(0, Math.abs(bmrEntry.amount) + 200);
      const amount = intakeCount - target;
      const progress = target ? Math.min(100, Math.max(0, (intakeCount / target) * 100)) : 0;
      statusDisplay.style.setProperty("--progress", `${progress}%`);
      progressCaption.textContent = target
        ? `${Math.round(progress)}% of your ${target.toLocaleString()} calorie intake target`
        : "Add a BMR value below -200 to start tracking your daily intake.";
      if (amount < 0) {
        bmrMessageBox.textContent = `You need to eat ${Math.abs(amount)} more calories!`;
        bmrMessageBox.classList.add("visible");
      } else {
        bmrMessageBox.classList.remove("visible");
      }
    } else {
      bmrMessageBox.classList.remove("visible");
      statusDisplay.style.setProperty("--progress", "0%");
      progressCaption.textContent = "Add a BMR entry to start tracking your daily intake.";
    }
  }

  // localStorage for save state
  function setLocalStorage(name, value) {
    localStorage.setItem(name, value);
  }

  function getLocalStorage(name) {
    return localStorage.getItem(name) || "";
  }

  // Save and load state
  function saveState() {
    const state = { entries, totalCalories, proteinTotal, saturatedFatTotal, historyEntries, nextEntryId, nextHistoryId };
    setLocalStorage("calorieTrackerState", JSON.stringify(state));
  }

  function loadState() {
    const storedValue = getLocalStorage("calorieTrackerState");
    if (!storedValue) return;

    try {
      const state = JSON.parse(storedValue);
      if (state.entries && Array.isArray(state.entries)) {
        entries = state.entries;
        // Ensure all loaded entries have unique IDs (for backward compatibility with saved data from before IDs were added)
        let maxId = 0;
        entries.forEach(e => {
          if (e.id == null) {
            e.id = nextEntryId++;
          } else if (e.id >= maxId) {
            maxId = e.id + 1;
          }
        });
        if (maxId > nextEntryId) nextEntryId = maxId;
        totalCalories = state.totalCalories || 0;
        renderEntries();
        updateStatus();
        updateIntakeCount();
        updateBmrMessage();
      }
      proteinTotal = state.proteinTotal || 0;
      saturatedFatTotal = state.saturatedFatTotal || 0;
      updateProteinCount();
      updateSaturatedFatCount();
      if (state.historyEntries && Array.isArray(state.historyEntries)) {
        historyEntries = state.historyEntries;
        // Ensure all loaded history entries have unique IDs
        let maxHistId = 0;
        historyEntries.forEach(e => {
          if (e.id == null) {
            e.id = nextHistoryId++;
          } else if (e.id >= maxHistId) {
            maxHistId = e.id + 1;
          }
        });
        if (maxHistId > nextHistoryId) nextHistoryId = maxHistId;
        renderHistoryEntries();
      }
      // Restore ID counters from saved state if present
      if (state.nextEntryId && state.nextEntryId > nextEntryId) nextEntryId = state.nextEntryId;
      if (state.nextHistoryId && state.nextHistoryId > nextHistoryId) nextHistoryId = state.nextHistoryId;
    } catch (e) {
      console.error("Error loading saved state:", e);
    }
  }

  //Status
  function getTefValue() {
    const sum = entries.reduce((total, e) => total + (e.amount > 0 ? e.amount : 0), 0);
    return Math.round(sum * 0.1);
  }

  function updateStatus() {
    const tef = getTefValue();
    const adjusted = totalCalories - tef;
    statusValue.textContent = `${adjusted}`;
    if (adjusted < 1) {
      statusValue.style.color = "#77d6a9";
    } else {
      statusValue.style.color = "#e88957";
    }
  }

  function updateProteinCount() {
    proteinCount.textContent = `${proteinTotal}`;
  }

  function updateSaturatedFatCount() {
    saturatedFatCount.textContent = `${saturatedFatTotal}`;
  }



  function updateTefCount() {
    const sum = entries.reduce((total, e) => total + (e.amount > 0 ? e.amount : 0), 0);
    const tef = Math.round(sum * 0.1);
    tefCount.textContent = `${tef}`;
  }

  function updateIntakeCount() {
    const sum = entries.reduce((total, e) => total + (e.amount > 0 ? e.amount : 0), 0);
    intakeCount.textContent = `${sum}`;
    updateTefCount();
  }

  //Reset Button — custom modal confirmation
  const resetBtn = document.getElementById("resetBtn");
  const confirmModal = document.getElementById("confirmModal");
  const modalYes = document.getElementById("modalYes");
  const modalNo = document.getElementById("modalNo");

  let resetTarget = null; // "main" or "history"

  function showResetModal(target) {
    resetTarget = target;
    confirmModal.style.display = "flex";
  }

  function hideResetModal() {
    confirmModal.style.display = "none";
    resetTarget = null;
  }

  function performMainReset() {
    // Keep the persistent BMR / NEAT entries across a reset
    entries = entries.filter(e => {
      const desc = e.description.toUpperCase();
      return desc === "BMR" || desc === "NEAT";
    });
    totalCalories = entries.reduce((sum, e) => sum + e.amount, 0);
    proteinTotal = 0;
    saturatedFatTotal = 0;

    renderEntries();

    updateStatus();
    updateIntakeCount();
    updateBmrMessage();
    updateProteinCount();
    updateSaturatedFatCount();
    saveState();
  }

  function performHistoryReset() {
    historyEntries = [];

    const histEntriesList = document.querySelector(".histEntries-list");
    if (histEntriesList) histEntriesList.innerHTML = "";

    saveState();
  }

  resetBtn.addEventListener("click", () => showResetModal("main"));

  modalYes.addEventListener("click", () => {
    if (resetTarget === "main") {
      performMainReset();
    } else if (resetTarget === "history") {
      performHistoryReset();
    }
    hideResetModal();
  });

  modalNo.addEventListener("click", hideResetModal);

  // Entries
  function createEntryElement(id, description, amount, time, saturatedFat, protein) {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "10px";
    li.style.marginTop = "6px";
    li.style.color = "hsl(0,0%,80%)";

    // Remove button
    const removeBtn = document.createElement("button");
    const icon = document.createElement("img");
    icon.src = "icons/remove.svg";
    icon.alt = "Remove";
    icon.style.width = "14px";
    icon.style.height = "14px";
    icon.style.verticalAlign = "middle";

    // Add image to button
    removeBtn.appendChild(icon);

    removeBtn.style.backgroundColor = "hsla(0, 0%, 0%, 0.00)";
    removeBtn.style.color = "white";
    removeBtn.style.border = "none";
    removeBtn.style.padding = "4px";
    removeBtn.style.cursor = "pointer";

    // Text span
    const textSpan = document.createElement("span");
    textSpan.textContent = `${description}: ${amount}`;

    // Remove logic
    removeBtn.addEventListener("click", () => {
      entriesList.removeChild(li);
      const entry = entries.find(e => e.id === id);
      if (entry) {
        totalCalories -= entry.amount;
        saturatedFatTotal = Math.max(0, saturatedFatTotal - (entry.saturatedFat || 0));
        proteinTotal = Math.max(0, proteinTotal - (entry.protein || 0));
        updateSaturatedFatCount();
        updateProteinCount();
      }
      entries = entries.filter(e => e.id !== id);

      // If a persistent BMR / NEAT entry was removed, clear its input so it
      // is not silently re-added on the next change / click of Add Entry.
      if (entry) {
        const desc = entry.description.toUpperCase();
        if (desc === "BMR") inputBMR.value = "";
        if (desc === "NEAT") inputNEAT.value = "";
      }
      updateStatus();
      updateIntakeCount();
      updateBmrMessage();
      saveState();
    });

    li.appendChild(removeBtn);
    li.appendChild(textSpan);
    entriesList.appendChild(li);

    // Click on the entry to show its recorded time at the click position
    li.addEventListener("click", (event) => {
      // Ignore clicks on the remove button
      if (event.target.closest("button")) return;
      if (time) showTimeTooltip(event, time, saturatedFat, protein);
    });
  }

  function renderEntries() {
    entriesList.innerHTML = "";
    entries.forEach(entry => {
      createEntryElement(entry.id, entry.description, entry.amount, entry.time, entry.saturatedFat, entry.protein);
    });
  }

  // Persistent BMR / NEAT base entries — added as negative values and
  // overwritten any time a new value is entered.
  function upsertBaseEntry(type, rawValue) {
    const value = parseFloat(rawValue);
    if (!value || value <= 0) return; // ignore empty, zero or invalid input

    const amount = -Math.abs(value);
    const existing = entries.find(e => e.description.toUpperCase() === type);
    if (existing) {
      existing.amount = amount;
    } else {
      entries.push({ id: nextEntryId++, description: type, amount, time: formatCurrentTime() });
    }

    renderEntries();
    totalCalories = entries.reduce((sum, e) => sum + e.amount, 0);
    updateStatus();
    updateIntakeCount();
    updateBmrMessage();
    saveState();

    // The value is now recorded as a persistent entry, so don't leave it
    // sitting in the input field.
    if (type === "BMR") inputBMR.value = "";
    if (type === "NEAT") inputNEAT.value = "";
  }

  // Committing a BMR / NEAT value (blur / Enter) adds or overwrites its entry
  inputBMR.addEventListener("change", () => upsertBaseEntry("BMR", inputBMR.value));
  inputNEAT.addEventListener("change", () => upsertBaseEntry("NEAT", inputNEAT.value));

  inputBMR.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      upsertBaseEntry("BMR", inputBMR.value);
    }
  });

  inputNEAT.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      upsertBaseEntry("NEAT", inputNEAT.value);
    }
  });

  //New entries
  addListBtn.addEventListener("click", () => {
    // Keep persistent BMR / NEAT entries in sync when the user adds an entry
    upsertBaseEntry("BMR", inputBMR.value);
    upsertBaseEntry("NEAT", inputNEAT.value);

    const description = inputDescrip.value.trim();
    const amount = parseFloat(inputAmount.value.trim()) || 0;
    const protein = parseFloat(inputProtein.value.trim()) || 0;
    const saturatedFat = parseFloat(inputSaturatedFat.value.trim()) || 0;

    const entry = { id: nextEntryId++, description, amount, saturatedFat, protein, time: formatCurrentTime() };
    entries.push(entry);
    createEntryElement(entry.id, description, amount, entry.time, entry.saturatedFat, entry.protein);

    totalCalories += amount;
    updateStatus();
    updateIntakeCount();
    updateBmrMessage();

    if (protein > 0) {
      proteinTotal += protein;
      // Link the protein history item to the entry via its unique id so it can
      // be removed together with the entry later. Matching by description alone
      // is unsafe because multiple entries can share the same name (e.g. "Protein").

      updateProteinCount();

    }

    if (saturatedFat > 0) {
      saturatedFatTotal += saturatedFat;
      updateSaturatedFatCount();
    }

    saveState();

    inputDescrip.value = "";
    inputAmount.value = "";
    inputProtein.value = "";
    inputSaturatedFat.value = "";
  });

  // Added "enter" key to trigger new entry
  inputAmount.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addListBtn.click();
    }
  });

  inputProtein.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addListBtn.click();
    }
  });

  inputSaturatedFat.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addListBtn.click();
    }
  });

  

  // --- History Entries ---

  // Get the table body for history entries
  function getHistEntriesList() {
    return document.querySelector(".histEntries-list");
  }

  function createHistoryEntryElement(id, date, amount, savedEntries) {
    const row = document.createElement("tr");
    row.style.color = "hsl(0,0%,80%)";
    row.style.cursor = savedEntries && savedEntries.length > 0 ? "pointer" : "default";

    // Remove button cell
    const removeCell = document.createElement("td");
    const removeBtn = document.createElement("button");
    const icon = document.createElement("img");
    icon.src = "icons/remove.svg";
    icon.alt = "Remove";
    icon.style.width = "14px";
    icon.style.height = "14px";
    icon.style.verticalAlign = "middle";

    removeBtn.appendChild(icon);
    removeBtn.style.backgroundColor = "hsla(0, 0%, 0%, 0.00)";
    removeBtn.style.color = "white";
    removeBtn.style.border = "none";
    removeBtn.style.padding = "4px";
    removeBtn.style.cursor = "pointer";

    removeCell.appendChild(removeBtn);

    // Date cell
    const dateCell = document.createElement("td");
    dateCell.textContent = date;

    // Amount cell
    const amountCell = document.createElement("td");
    amountCell.textContent = amount;
    amountCell.className = amount > 0 ? "histAmount-positive" : "histAmount-negative";

    // Remove logic
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      getHistEntriesList().removeChild(row);
      historyEntries = historyEntries.filter(e => e.id !== id);
      saveState();
    });

    // Click on row to show summary popup (if there are saved entries)
    if (savedEntries && savedEntries.length > 0) {
      const showSummary = () => showEntrySummary(date, amount, savedEntries);
      dateCell.addEventListener("click", showSummary);
      amountCell.addEventListener("click", showSummary);
    }

    row.appendChild(removeCell);
    row.appendChild(dateCell);
    row.appendChild(amountCell);
    return row;
  }

  function renderHistoryEntries() {
    const list = getHistEntriesList();
    list.innerHTML = "";
    historyEntries.forEach(entry => {
      const saved = entry.savedEntries || [];
      const row = createHistoryEntryElement(entry.id, entry.date, entry.amount, saved);
      list.appendChild(row);
    });
  }

  histAddBtn.addEventListener("click", () => {
    const date = histDate.value.trim();
    const amount = parseFloat(histAmount.value.trim()) || 0;

    if (!date) return;

    const entry = { id: nextHistoryId++, date, amount };
    historyEntries.push(entry);

    const row = createHistoryEntryElement(entry.id, date, amount, []);
    getHistEntriesList().appendChild(row);

    saveState();

    histDate.value = "";
    histAmount.value = "";
  });

  // Enter key to trigger history add
  histAmount.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      histAddBtn.click();
    }
  });

  // History reset
  histResetBtn.addEventListener("click", () => showResetModal("history"));

  // --- Save button & Summary Modal ---

  const summaryModal = document.getElementById("summaryModal");
  const summaryDateTitle = document.getElementById("summaryDateTitle");
  const summaryContent = document.getElementById("summaryContent");
  const summaryCloseBtn = document.getElementById("summaryCloseBtn");

  function showEntrySummary(date, amount, savedEntries) {
    const sign = amount >= 0 ? "+" : "";
    summaryDateTitle.textContent = `Entries for ${date} (${sign}${amount})`;

    summaryContent.innerHTML = "";

    if (!savedEntries || savedEntries.length === 0) {
      summaryContent.innerHTML = "<p style='text-align:center;color:var(--text-muted);'>No entries saved for this record.</p>";
    } else {
      const list = document.createElement("ul");
      list.style.listStyle = "none";
      list.style.padding = "0";
      list.style.margin = "0";

      savedEntries.forEach(entry => {
        const li = document.createElement("li");
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        li.style.padding = "6px 0";
        li.style.borderBottom = "1px solid var(--border-color)";
        li.style.color = "var(--text-primary)";

        const details = document.createElement("div");
        details.style.display = "flex";
        details.style.flexDirection = "column";
        details.style.gap = "2px";

        const descSpan = document.createElement("span");
        descSpan.textContent = entry.description || "(no description)";
        details.appendChild(descSpan);

        const val = parseFloat(entry.amount) || 0;
        if (val >= 0) {
        const nutrientsSpan = document.createElement("span");
        const protein = parseFloat(entry.protein) || 0;
        const saturatedFat = parseFloat(entry.saturatedFat) || 0;
        nutrientsSpan.textContent = `Protein: ${protein}g · Sat fat: ${saturatedFat}g`;
        nutrientsSpan.style.fontSize = "0.85em";
        nutrientsSpan.style.color = "var(--text-muted)";
        details.appendChild(nutrientsSpan);
        }

        const amountSpan = document.createElement("span");
        amountSpan.textContent = `${val >= 0 ? `+${val}` : val}`;
        amountSpan.style.color = val > 0 ? "var(--danger)" : "var(--success)";
        amountSpan.style.fontWeight = "600";

        li.appendChild(details);
        li.appendChild(amountSpan);
        list.appendChild(li);
      });

      summaryContent.appendChild(list);
    }

    summaryModal.style.display = "flex";
  }

  function hideEntrySummary() {
    summaryModal.style.display = "none";
  }

  summaryCloseBtn.addEventListener("click", hideEntrySummary);

  // Close summary modal when clicking outside the box
  summaryModal.addEventListener("click", (e) => {
    if (e.target === summaryModal) hideEntrySummary();
  });

  // Save button: records current status, date, and all entries to history
  saveBtn.addEventListener("click", () => {
    const currentStatusValue = parseInt(statusValue.textContent, 10) || 0;
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const today = `${month}/${day}`;

    // Snapshot of all current entries
    const savedEntries = entries.map(e => ({
      description: e.description,
      amount: e.amount,
      protein: e.protein || 0,
      saturatedFat: e.saturatedFat || 0
    }));

    const entry = {
      id: nextHistoryId++,
      date: today,
      amount: currentStatusValue,
      savedEntries: savedEntries
    };

    historyEntries.push(entry);

    const row = createHistoryEntryElement(entry.id, today, currentStatusValue, savedEntries);
    getHistEntriesList().appendChild(row);

    saveState();
  });

  // Load saved data on start
  loadState();
  updateProteinCount();
  updateIntakeCount();
});

// Hidden Menu
const menu = document.querySelector('#menu');
const hiddenMenu = document.querySelector('.hidden-menu');

menu.addEventListener('click', () => {
  menu.classList.toggle('active');
  hiddenMenu.classList.toggle('active');
});
