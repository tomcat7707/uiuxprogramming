const serviceName = "차와 함께 오래";


const themeButton = document.querySelector("#theme-button");
const nicknameInput = document.querySelector("#nickname");
const nicknameCount = document.querySelector("#nickname-count");
const startButton = document.querySelector("#start-button");


// 기말과제 - 화면 테마 설정 저장 및 복구
const themeKey = "car-theme-v1";

// 화면 테마 적용
function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);

    themeButton.textContent = isDark
        ? "밝은 테마로 바꾸기"
        : "어두운 테마로 바꾸기";
}

// 저장한 테마 설정 불러오기
function restoreTheme() {
    try {
        const savedTheme = localStorage.getItem(themeKey);

        applyTheme(savedTheme === "dark");
    } catch {
        applyTheme(false);
    }
}

// 화면 테마 변경 및 저장
function handleThemeClick() {
    const isDark = !document.body.classList.contains("dark");

    applyTheme(isDark);

    try {
        localStorage.setItem(
            themeKey,
            isDark ? "dark" : "light"
        );
    } catch {
        // 저장에 실패해도 현재 화면의 테마는 유지
    }
}

themeButton.addEventListener("click", handleThemeClick);

restoreTheme();


function handleNicknameInput() {
    const maxLength = nicknameInput.maxLength;
    const currentLength = Math.min(nicknameInput.value.length, maxLength);

    nicknameCount.textContent = currentLength + " / " + maxLength;
}

nicknameInput.addEventListener("input", handleNicknameInput);


const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function resetTabsAndPanels() {
    tabs.forEach(function (tab) {
        tab.classList.remove("is-active");
        tab.setAttribute("aria-selected", "false");
    });

    panels.forEach(function (panel) {
        panel.classList.remove("is-active");
        panel.hidden = true;
    });
}

function activateTab(clickedTab) {
    const targetSelector = clickedTab.dataset.target;
    const targetPanel = document.querySelector(targetSelector);

    clickedTab.classList.add("is-active");
    clickedTab.setAttribute("aria-selected", "true");

    targetPanel.classList.add("is-active");
    targetPanel.hidden = false;
}

function handleTabClick(event) {
    resetTabsAndPanels();
    activateTab(event.currentTarget);
}

tabs.forEach(function (tab) {
    tab.addEventListener("click", handleTabClick);
});

const navLinks = document.querySelectorAll(".site-nav a");


const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");



function updateCurrentNav() {
    const currentHash = window.location.hash;

    const activeHash =
        !currentHash || currentHash === "#top"
            ? "#about"
            : currentHash;

    navLinks.forEach((link) => {
        const current =
            link.getAttribute("href") === activeHash;

        link.classList.toggle("is-current", current);

        if (current) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    const currentLink = document.querySelector(
        '.site-nav a[aria-current="location"]'
    );

    const pageName = currentLink
        ? currentLink.textContent.trim()
        : "홈";

    document.title = pageName + " | 차와 함께 오래";
}


window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();


menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");

    menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";

    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// 11주차 - Esc로 모바일 메뉴 닫기
document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" ||
        !mainNav.classList.contains("is-open")) return;

    mainNav.classList.remove("is-open");
    menuToggle.textContent = "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
});


navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        mainNav.classList.remove("is-open");
        menuToggle.textContent = "메뉴 열기";
        menuToggle.setAttribute("aria-expanded", "false");

        // 이미 작성 화면이 열려 있으면 현재 단계로 이동
        if (
            link.getAttribute("href") === "#memo-start" &&
            !trainingFlow.hidden
        ) {
            event.preventDefault();
            focusCurrentMemoStep();
        }
    });
});



const trainingFlow = document.querySelector("#training-flow");

const memoForm = document.querySelector("#memo-form");

memoForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (flowSteps[2].hidden || isSubmitting) return;

    if (!validateSymptom()) {
        showStep(0);
        symptomInput.focus();
        return;
    }
    const submittedData = new FormData(memoForm);

    setSubmitState("loading", "상담 메모를 작성하고 있습니다.");

    window.setTimeout(() => {

        if (forceSaveFailure) {
            setSubmitState("error", "메모 작성 처리에 실패했습니다. 입력 내용은 그대로 유지됩니다. 다시 시도해 주세요.");
            return;
        }

        completeSymptom.textContent = submittedData.get("symptom");
        const frequencyLabels = ["한 번", "가끔", "자주"];

        completeFrequency.textContent =
            frequencyLabels[Number(submittedData.get("frequency"))];

        if (submittedData.has("warning")) {
            completeWarning.textContent = submittedData.get("warning-color");
        } else {
            completeWarning.textContent = summaryWarning.textContent;
        }

        currentCompletedMemoId = nextMemoId++;
        currentCompletedAt = new Date().toISOString();

        currentCompletedCarModel =
            String(submittedData.get("carModel") || "").trim();

        completeCarModel.textContent =
            currentCompletedCarModel || "미입력";

        completeDate.textContent =
            formatMemoDate(currentCompletedAt);

        setSubmitState("success", "상담 메모 작성이 완료되었습니다.");
        showStep(3);

        saveDraft();
    }, 600);
});

const flowSteps = trainingFlow.querySelectorAll(".step");
const progressItems = trainingFlow.querySelectorAll(".progress_item");
const symptomInput = document.querySelector("#symptom-input");
const symptomError = document.querySelector("#symptom-error");

const symptomField = document.querySelector("#symptom-field");
const symptomHelp = document.querySelector("#symptom-help");
const symptomCount = document.querySelector("#symptom-count");

const symptomNext = document.querySelector("#symptom-next");
const frequencyRange = document.querySelector("#frequency-range");
const frequencyValue = document.querySelector("#frequency-value");
const warningOption = document.querySelector("#warning-option");
const warningOptions = document.querySelector("#warning-options");
const warningColorInputs = document.querySelectorAll('input[name="warning-color"]');
const optionPrev = document.querySelector("#option-prev");
const optionNext = document.querySelector("#option-next");
const summaryPrev = document.querySelector("#summary-prev");
const finishButton = document.querySelector("#finish-button");
const submitStatus = document.querySelector("#submit-status");
let isSubmitting = false;
const forceSaveFailure = new URLSearchParams(location.search).has("save-error");

function setSubmitState(state, message) {
    isSubmitting = state === "loading";
    memoForm.setAttribute("aria-busy", String(isSubmitting));

    finishButton.disabled = isSubmitting;
    draftDiscard.disabled = isSubmitting;

    finishButton.textContent = isSubmitting
        ? "메모 작성 중…"
        : "메모 작성 완료하기";

    submitStatus.textContent = message;

    submitStatus.classList.toggle("is-success", state === "success");
    submitStatus.classList.toggle("has-error", state === "error");
}

const restartButton = document.querySelector("#restart-button");
const summaryCarModel = document.querySelector("#summary-car-model");
const summarySymptom = document.querySelector("#summary-symptom");
const summaryFrequency = document.querySelector("#summary-frequency");
const summaryWarning = document.querySelector("#summary-warning");

const completeCarModel = document.querySelector("#complete-car-model");
const completeDate = document.querySelector("#complete-date");

const completeSymptom = document.querySelector("#complete-symptom");
const completeFrequency = document.querySelector("#complete-frequency");
const completeWarning = document.querySelector("#complete-warning");

const frequencyValues = ["한 번", "가끔", "자주"];

const formData = {
    symptom: "", frequency: "가끔", warning: false, warningColor: "잘 모르겠음"
};

// 13주차 - 작성 중인 상담 메모 임시 보관
let currentStep = 0;
let returnToSummary = false;

const draftKey = "car-memo-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

const discardDialog = document.querySelector("#discard-dialog");
const discardBack = document.querySelector("#discard-back");
const discardConfirm = document.querySelector("#discard-confirm");
let discardTrigger = null;


// 기말과제 - 저장된 상담 메모 삭제 확인
const deleteMemoDialog = document.querySelector("#delete-memo-dialog");
const deleteMemoTarget = document.querySelector("#delete-memo-target");
const deleteMemoBack = document.querySelector("#delete-memo-back");
const deleteMemoConfirm = document.querySelector("#delete-memo-confirm");

let pendingDeleteMemoId = null;
let deleteMemoTrigger = null;


function getDraftValues() {
    return {
        carModel: nicknameInput.value,
        symptom: symptomInput.value,
        frequency: frequencyRange.value,
        warning: warningOption.checked,
        warningColor: document.querySelector('input[name="warning-color"]:checked').value,
        step: currentStep === 3 ? 2 : currentStep,
        returnToSummary: returnToSummary
    };
}

function hasDraftInput(draft) {
    return Boolean(
        draft.carModel?.trim() ||
        draft.symptom ||
        draft.frequency !== "1" ||
        draft.warning
    );
}


function saveDraft() {
    const draft = getDraftValues();

    if (!hasDraftInput(draft)) {
        clearDraft();
        return;
    }

    draftDiscard.hidden = currentStep === 3;

    try {
        sessionStorage.setItem(draftKey, JSON.stringify(draft));

        const savedMessage = currentStep === 3
            ? "새로고침하면 3단계부터 이어서 작성할 수 있어요."
            : "작성 중인 내용을 저장했어요.";

        if (draftStatus.textContent !== savedMessage) {
            draftStatus.textContent = savedMessage;
        }
    } catch {
        draftStatus.textContent =
            "작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
    }
}


memoForm.addEventListener("input", saveDraft);
memoForm.addEventListener("change", saveDraft);

function readDraft() {
    try {
        const draft = JSON.parse(sessionStorage.getItem(draftKey));

        if (!draft || typeof draft.symptom !== "string") {
            return null;
        }

        return draft;
    } catch {
        return null;
    }
}

function restoreDraft() {
    const draft = readDraft();

    if (!draft) return;

    nicknameInput.value = typeof draft.carModel === "string"
        ? draft.carModel.slice(0, 20)
        : "";

    handleNicknameInput();

    symptomInput.value = draft.symptom.slice(0, 60);
    updateSymptomExperience();

    const frequency = ["0", "1", "2"].includes(draft.frequency)
        ? draft.frequency : "1";

    frequencyRange.value = frequency;
    frequencyValue.value = frequencyValues[frequency];

    warningOption.checked = draft.warning === true;

    const warningColor = ["빨간색", "노란색", "잘 모르겠음"].includes(draft.warningColor)
        ? draft.warningColor : "잘 모르겠음";

    warningColorInputs.forEach((input) => {
        input.checked = input.value === warningColor;
    });

    syncWarningOptions();

        const validStep = Number.isInteger(draft.step)
        && draft.step >= 0 && draft.step <= 2;

    const step = validStep && symptomInput.value.trim().length >= 2
        ? draft.step : 0;

    returnToSummary =
        step === 0 && draft.returnToSummary === true;

    if (step === 2) updateSummary();

    trainingFlow.hidden = false;

    showStep(step, false);

    draftStatus.textContent =
        `작성 내용을 불러왔어요. ${step + 1}단계부터 이어서 작성하세요.`;

    draftDiscard.hidden = currentStep === 3;

    // 작성 상태는 복구하되 사용자가 지정한 이동 경로를 우선함

    const currentHash = window.location.hash;

    if (!currentHash || currentHash === "#memo-start") {
        if (!currentHash) {
            history.replaceState(null, "", "#memo-start");
        }

        updateCurrentNav();

        trainingFlow.scrollIntoView({ block: "start" });

    } else if (
        ["#about", "#steps", "#memo-storage", "#top"].includes(currentHash)
    ) {
        // 작성 화면 복구 후 지정된 메뉴 위치로 이동
        requestAnimationFrame(() => {
            const target = document.querySelector(currentHash);

            if (target) {
                target.scrollIntoView({ block: "start" });
            }
        });
    }
}



function clearDraft() {
    try {
        sessionStorage.removeItem(draftKey);
    } catch {
        /* 저장소에 접근할 수 없는 경우 */
    }

    draftDiscard.hidden = true;
    draftStatus.textContent = "";
}


// 작성 내용 삭제 확인 팝업 열기
function openDiscardDialog(trigger) {
    discardTrigger = trigger;

    const title = document.querySelector("#discard-dialog-title");
    const description = document.querySelector("#discard-dialog-description");

    if (trigger === restartButton) {
        title.textContent = "저장하지 않은 내용을 지울까요?";
        description.textContent =
            "아직 저장하지 않은 상담 메모가 있습니다. 지운 내용은 다시 불러올 수 없습니다.";
    } else {
        title.textContent = "기존 작성 내용을 지울까요?";
        description.textContent =
            "지금까지 작성한 상담 메모가 삭제됩니다. 지운 내용은 다시 불러올 수 없습니다.";
    }

    discardDialog.showModal();
    discardBack.focus();
}

// 작성 내용 삭제 취소
function cancelDiscardDialog() {
    const trigger = discardTrigger;

    discardDialog.close();
    discardTrigger = null;

    if (trigger && trigger.isConnected) {
        trigger.focus();
    }
}

draftDiscard.addEventListener("click", () => {
    if (isSubmitting) return;

    openDiscardDialog(draftDiscard);
});

discardBack.addEventListener("click", cancelDiscardDialog);

discardConfirm.addEventListener("click", () => {
    discardDialog.close();
    discardTrigger = null;

    resetMemoForm();

    draftStatus.textContent =
        "기존 작성 내용을 지웠어요. 처음부터 작성해 주세요.";
});

discardDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    cancelDiscardDialog();
});



function showStep(index, save = true) {
    currentStep = index;

    flowSteps.forEach((step, i) => {
        step.hidden = i !== index;
    });

    progressItems.forEach((item, i) => {
        item.classList.toggle("is-active", i === index);
    });

    if (index === 0) {
        symptomNext.textContent = returnToSummary
            ? "수정 내용 확인하기"
            : "발생 빈도 선택하기";
    }

    if (index === 1) {

        updateFrequencyDisplay();

        document.querySelector("#option-car-model").textContent =
            nicknameInput.value.trim() || "미입력";

        document.querySelector("#option-symptom").textContent =
            symptomInput.value.trim();
    }

    if (save && index <= 2) {
        saveDraft();
    }
}


const startDialog = document.querySelector("#start-dialog");
const dialogBack = document.querySelector("#dialog-back");
const dialogConfirm = document.querySelector("#dialog-confirm");


// 기말과제 - 상담 메모 작성 시작 및 이어서 작성
const sidebarCta = document.querySelector(".sidebar-cta");

let startTrigger = null;

function focusCurrentMemoStep() {

    // 상담 메모 작성 메뉴와 주소 상태 연동
    if (window.location.hash !== "#memo-start") {
        history.pushState(null, "", "#memo-start");
    }

    updateCurrentNav();

    trainingFlow.scrollIntoView({ block: "start" });

    if (currentStep === 0) {
        nicknameInput.focus({ preventScroll: true });
    } else if (currentStep === 1) {
        frequencyRange.focus({ preventScroll: true });
    } else if (currentStep === 2) {
        flowSteps[2].querySelector("h3").focus({ preventScroll: true });
    } else if (currentStep === 3) {
        const target = saveMemoButton.disabled
            ? restartButton
            : saveMemoButton;

        target.focus({ preventScroll: true });
    }
}

function openMemoStart(trigger) {
    if (!trainingFlow.hidden) {
        focusCurrentMemoStep();
        return;
    }

    startTrigger = trigger;

    startDialog.showModal();

    document.querySelector("#start-dialog-title").focus();
}

startButton.addEventListener("click", () => {
    openMemoStart(startButton);
});

sidebarCta.addEventListener("click", (event) => {
    event.preventDefault();
    openMemoStart(sidebarCta);
});

// 작성 시작 취소
function cancelMemoStart() {
    const trigger = startTrigger;

    startDialog.close();
    startTrigger = null;

    if (trigger && trigger.isConnected) {
        trigger.focus();
    }
}

dialogBack.addEventListener("click", cancelMemoStart);


startDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    cancelMemoStart();
});

dialogConfirm.addEventListener("click", () => {
    startDialog.close();
    startTrigger = null;

    trainingFlow.hidden = false;

    showStep(0);
    focusCurrentMemoStep();
});


function validateSymptom() {
    const value = symptomInput.value.trim();

    if (!value) {
        symptomError.textContent = "차량에서 느낀 현상을 입력해 주세요.";
        symptomInput.classList.add("has-error");
        symptomInput.setAttribute("aria-invalid", "true");
        updateSymptomExperience();
        symptomInput.focus();
        return false;
    }

    if (value.length < 2) {
        symptomError.textContent = "차량에서 느낀 현상을 2자 이상 입력해 주세요.";
        symptomInput.classList.add("has-error");
        symptomInput.setAttribute("aria-invalid", "true");
        updateSymptomExperience();
        symptomInput.focus();
        return false;
    }

    symptomError.textContent = "";
    symptomInput.classList.remove("has-error");
    symptomInput.removeAttribute("aria-invalid");
    updateSymptomExperience()
    formData.symptom = value;
    return true;
}

function updateSymptomExperience() {
    const length = symptomInput.value.length;
    const valid = symptomInput.value.trim().length >= 2;
    const hasError = symptomInput.getAttribute("aria-invalid") === "true";

    symptomCount.textContent = length + " / 60자";

    symptomField.classList.toggle("has-error", hasError);
    symptomField.classList.toggle("is-valid", valid && !hasError);

    symptomHelp.textContent = valid && !hasError
        ? "입력 조건을 충족했습니다."
        : "차량에서 느낀 증상을 2자 이상 60자 이하로 입력해 주세요.";
}

symptomInput.addEventListener("input", () => {
    if (symptomInput.getAttribute("aria-invalid") === "true") {
        validateSymptom();
    } else {
        updateSymptomExperience();
    }
});

updateSymptomExperience();


symptomNext.addEventListener("click", () => {
    if (!validateSymptom()) return;

    if (returnToSummary) {
        returnToSummary = false;

        updateSummary();
        showStep(2);

        document.querySelector('.step[data-step="3"] h3').focus();
        return;
    }

    showStep(1);
});




function updateFrequencyDisplay() {
    const selectedFrequency =
        frequencyValues[frequencyRange.value];

    frequencyValue.value = selectedFrequency;

    frequencyRange.setAttribute(
        "aria-valuetext",
        selectedFrequency
    );
}

frequencyRange.addEventListener("input", updateFrequencyDisplay);


function syncWarningOptions() {
    const open = warningOption.checked;

    warningOption.setAttribute("aria-expanded", String(open));
    warningOptions.hidden = !open;

    warningColorInputs.forEach((input) => {
        input.disabled = !open;
    });
}

warningOption.addEventListener("change", syncWarningOptions);
syncWarningOptions();


optionPrev.addEventListener("click", () => showStep(0));
function updateSummary() {
    formData.symptom = symptomInput.value.trim();
    formData.frequency = frequencyValues[frequencyRange.value];
    formData.warning = warningOption.checked;
    const color = document.querySelector('input[name="warning-color"]:checked');
    formData.warningColor = color.value;

    summaryCarModel.textContent =
    nicknameInput.value.trim() || "미입력";

    summarySymptom.textContent = formData.symptom;
    summaryFrequency.textContent = formData.frequency;
    summaryWarning.textContent = formData.warning ? formData.warningColor : "경고등 정보 미입력";
}

optionNext.addEventListener("click", () => {
    updateSummary();
    showStep(2);

    document.querySelector('.step[data-step="3"] h3').focus();
});


const summaryEditSymptom = document.querySelector("#summary-edit-symptom");

summaryEditSymptom.addEventListener("click", () => {
    if (isSubmitting) return;

    returnToSummary = true;
    showStep(0);
    nicknameInput.focus();
});

summaryPrev.addEventListener("click", () => {
    if (isSubmitting) return;

    returnToSummary = false;
    showStep(1);
    frequencyRange.focus();
});


function resetMemoForm() {
    returnToSummary = false;

    clearDraft();

    formData.symptom = "";
    formData.frequency = "가끔";
    formData.warning = false;
    formData.warningColor = "잘 모르겠음";

    nicknameInput.value = "";
    handleNicknameInput();

    symptomInput.value = "";
    symptomError.textContent = "";
    symptomInput.classList.remove("has-error");

    symptomInput.removeAttribute("aria-invalid");
    symptomField.classList.remove("is-valid", "has-error");
    updateSymptomExperience();

    frequencyRange.value = "1";
    frequencyValue.value = "가끔";
    warningOption.checked = false;
    syncWarningOptions();
    document.querySelector('input[name="warning-color"][value="잘 모르겠음"]').checked = true;

    summaryCarModel.textContent = "";
    completeCarModel.textContent = "";
    completeDate.textContent = "";

    currentCompletedMemoId = null;
    currentCompletedAt = null;

    currentCompletedCarModel = "";

    summarySymptom.textContent = "";
    summaryFrequency.textContent = "";
    summaryWarning.textContent = "";

    completeSymptom.textContent = "";
    completeFrequency.textContent = "";
    completeWarning.textContent = "";


    saveMemoButton.textContent = "메모 저장하기";
    saveMemoButton.disabled = false;
    editCompletedButton.hidden = false;

    saveMemoMessage.textContent =
        "아직 저장하지 않은 메모입니다.";

    setSubmitState("idle", "");

    showStep(0);
    symptomInput.focus();
}



restartButton.addEventListener("click", () => {
    const alreadySaved = savedMemos.some(
        (memo) => memo.id === currentCompletedMemoId
    );

    if (currentStep === 3 &&
        currentCompletedMemoId !== null &&
        !alreadySaved) {

        openDiscardDialog(restartButton);
        return;
    }

    resetMemoForm();
});


const saveMemoButton = document.querySelector("#save-memo-button");
const saveMemoMessage = document.querySelector("#save-memo-message");
const memoStorageMessage = document.querySelector("#memo-storage-message");
const memoCount = document.querySelector("#memo-count");

const editCompletedButton =
    document.querySelector("#edit-completed-button");

// 저장 전 작성 내용 수정
editCompletedButton.addEventListener("click", () => {
    if (currentStep !== 3 || saveMemoButton.disabled) return;

    currentCompletedMemoId = null;
    returnToSummary = false;

    saveMemoMessage.textContent =
        "아직 저장하지 않은 메모입니다.";

    setSubmitState("idle", "");
    updateSummary();
    showStep(2);
    focusCurrentMemoStep();
});

const savedMemoList = document.querySelector("#saved-memo-list");



// 기말과제 - 여러 건의 상담 메모 관리

const savedMemosKey = "car-saved-memos-v1";
let memoStorageAvailable = true;

const savedMemos = loadSavedMemos();

let nextMemoId = savedMemos.reduce(
    (maxId, memo) => Math.max(maxId, memo.id),
    0
) + 1;

let currentCompletedMemoId = null;

let currentCompletedAt = null;
let currentCompletedCarModel = "";

// 상담 메모 작성 날짜 표시
function formatMemoDate(dateValue) {
    if (!dateValue) return "기록 없음";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "기록 없음";
    }

    return date.toLocaleDateString("ko-KR");
}


// 보관된 상담 메모 불러오기
function loadSavedMemos() {
    try {
        const stored = localStorage.getItem(savedMemosKey);

        if (stored === null) return [];

        const memos = JSON.parse(stored);

        if (!Array.isArray(memos) || !memos.every((memo) =>
            memo &&
            Number.isSafeInteger(memo.id) &&
            memo.id > 0 &&
            typeof memo.symptom === "string" &&
            typeof memo.frequency === "string" &&
            typeof memo.warning === "string"
        )) {
            throw new Error("잘못된 메모 데이터");
        }

        if (new Set(memos.map((memo) => memo.id)).size !== memos.length) {
            throw new Error("중복된 메모 번호");
        }

        return memos.map((memo) => ({
            ...memo,
            carModel: typeof memo.carModel === "string"
                ? memo.carModel.slice(0, 20).trim()
                : "",
            createdAt: typeof memo.createdAt === "string"
                && !Number.isNaN(new Date(memo.createdAt).getTime())
                ? memo.createdAt
                : null
        }));

    } catch {
        memoStorageAvailable = false;
        return [];
    }
}


// 상담 메모를 브라우저 저장소에 기록
function persistSavedMemos(memos) {
    if (!memoStorageAvailable) return false;

    try {
        localStorage.setItem(
            savedMemosKey,
            JSON.stringify(memos)
        );

        return true;

    } catch {
        return false;
    }
}


const filterButtons = document.querySelectorAll(".memo-filters .filter-button");
let currentFilter = "all";

const frequencyFilters = {
    once: "한 번",
    sometimes: "가끔",
    often: "자주"
};

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach((item) => {
            const selected = item === button;

            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        renderSavedMemos();
    });
});


// 선택한 조건에 해당하는 메모 가져오기
function getVisibleMemos() {
    if (currentFilter === "all") {
        return savedMemos;
    }

    return savedMemos.filter((memo) =>
        memo.frequency === frequencyFilters[currentFilter]
    );
}



// 저장 메모 삭제 확인 팝업 열기
function openDeleteMemoDialog(memo, button) {
    pendingDeleteMemoId = memo.id;
    deleteMemoTrigger = button;

    deleteMemoTarget.textContent =
        `차종: ${memo.carModel || "미입력"}\n` +
        `작성 날짜: ${formatMemoDate(memo.createdAt)}\n` +
        `이상 증상: ${memo.symptom}`;

    deleteMemoDialog.showModal();
    deleteMemoBack.focus();
}



// 상담 메모 상세 내용 생성
function createMemoDetail(memo) {
    const detail = document.createElement("div");
    detail.className = "memo-detail";
    detail.id = `memo-detail-${memo.id}`;
    detail.hidden = true;

    const heading = document.createElement("h4");
    heading.textContent = "상담 메모 상세 내용";

    const summary = document.createElement("div");
    summary.className = "summary-list";

    const items = [
        ["작성 날짜", formatMemoDate(memo.createdAt)],
        ["내 차종", memo.carModel || "미입력"],
        ["이상 증상", memo.symptom],
        ["발생 빈도", memo.frequency],
        ["경고등 정보", memo.warning]
    ];

    items.forEach(([label, value]) => {
        const row = document.createElement("div");

        const name = document.createElement("span");
        name.textContent = label;

        const content = document.createElement("strong");
        content.textContent = value;

        row.append(name, content);
        summary.append(row);
    });

    detail.append(heading, summary);

    return detail;
}


// 상담 메모 카드 생성
function createMemoCard(memo) {
    const card = document.createElement("li");
    card.className = "memo-card";
    card.dataset.memoId = memo.id;

    const state = document.createElement("p");
    state.className = "memo-state";
    state.textContent = "저장됨";

    const metadata = document.createElement("p");
    metadata.className = "memo-meta";

    metadata.textContent =
        `차종: ${memo.carModel || "미입력"} · 작성 날짜: ${formatMemoDate(memo.createdAt)}`;

    const title = document.createElement("h3");
    title.textContent = memo.symptom;

    const frequency = document.createElement("p");
    frequency.textContent = "발생 빈도: " + memo.frequency;

    const actions = document.createElement("div");
    actions.className = "step-actions";

    const openButton = document.createElement("button");
    openButton.className = "button primary-button";
    openButton.type = "button";
    openButton.textContent = "메모 상세 보기";
    openButton.dataset.action = "open";

    openButton.setAttribute("aria-expanded", "false");
    openButton.setAttribute("aria-controls", `memo-detail-${memo.id}`);

    const cancelButton = document.createElement("button");
    cancelButton.className = "button secondary-button";
    cancelButton.type = "button";
    cancelButton.textContent = "메모 삭제하기";
    cancelButton.dataset.action = "cancel";


    actions.append(openButton, cancelButton);

    const detail = createMemoDetail(memo);

    card.append(state, metadata, title, frequency, actions, detail);

    return card;
}



// 보관함 화면 갱신
function renderSavedMemos() {
    const visibleMemos = getVisibleMemos();

    memoCount.textContent =
        `전체 ${savedMemos.length}건 중 ${visibleMemos.length}건이 표시됩니다.`;

    savedMemoList.replaceChildren();

    visibleMemos.forEach((memo) => {
        savedMemoList.append(createMemoCard(memo));
    });

    if (!memoStorageAvailable) {
        memoStorageMessage.textContent =
            "저장된 메모를 불러오지 못했습니다. 브라우저 저장 설정을 확인해 주세요.";
    } else if (savedMemos.length === 0) {
        memoStorageMessage.textContent =
            "아직 저장된 메모가 없습니다. 상담 메모를 작성한 뒤 저장해 주세요.";
    } else if (visibleMemos.length === 0) {
        memoStorageMessage.textContent =
            "선택한 발생 빈도에 해당하는 메모가 없습니다.";
    } else {
        memoStorageMessage.textContent =
            `상담 메모 ${savedMemos.length}건이 저장되어 있습니다.`;
    }
}


// 작성 완료된 상담 메모 보관
function handleSaveMemoClick() {
    if (currentStep !== 3 || currentCompletedMemoId === null) {
        return;
    }

    const alreadySaved = savedMemos.some((memo) =>
        memo.id === currentCompletedMemoId
    );

    if (alreadySaved) {
        saveMemoMessage.textContent =
            "이미 저장한 상담 메모입니다.";
        return;
    }

    const memo = {
        id: currentCompletedMemoId,
        carModel: currentCompletedCarModel,
        createdAt: currentCompletedAt,
        symptom: completeSymptom.textContent,
        frequency: completeFrequency.textContent,
        warning: completeWarning.textContent
    };

    if (!persistSavedMemos([memo, ...savedMemos])) {
        saveMemoMessage.textContent =
            "메모를 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.";
        return;
    }

    savedMemos.unshift(memo);

    clearDraft();

    saveMemoMessage.textContent =
        "상담 메모를 저장했습니다.";

    saveMemoButton.textContent = "저장 완료";
    saveMemoButton.disabled = true;
    editCompletedButton.hidden = true;

    currentFilter = "all";


    filterButtons.forEach((button) => {
        const selected = button.dataset.filter === "all";

        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    renderSavedMemos();
}

saveMemoButton.addEventListener("click", handleSaveMemoClick);


// 선택한 상담 메모 열기 및 보관 취소
savedMemoList.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

    const card = button.closest(".memo-card");

    if (!card) return;

    const memoId = Number(card.dataset.memoId);

    const memoIndex = savedMemos.findIndex((memo) =>
        memo.id === memoId
    );

    if (memoIndex === -1) return;

    const memo = savedMemos[memoIndex];



    if (button.dataset.action === "open") {
        const detail = card.querySelector(".memo-detail");
        const willOpen = detail.hidden;

        detail.hidden = !willOpen;

        button.textContent = willOpen
            ? "상세 내용 닫기"
            : "메모 상세 보기";

        button.setAttribute("aria-expanded", String(willOpen));

        return;
    }




    if (button.dataset.action !== "cancel") return;

    openDeleteMemoDialog(memo, button);
});


// 저장된 상담 메모 삭제
function deleteSavedMemo(memoId) {
    const memoIndex = savedMemos.findIndex(
        (memo) => memo.id === memoId
    );

    if (memoIndex === -1) return;

    const remainingMemos = savedMemos.filter(
        (item) => item.id !== memoId
    );

    if (!persistSavedMemos(remainingMemos)) {
        memoStorageMessage.textContent =
            "메모를 삭제하지 못했습니다. 다시 시도해 주세요.";
        memoStorageMessage.focus();
        return;
    }

    savedMemos.splice(memoIndex, 1);

    if (memoId === currentCompletedMemoId) {
        saveMemoButton.textContent = "메모 저장하기";
        saveMemoButton.disabled = false;
        editCompletedButton.hidden = false;

        saveMemoMessage.textContent =
            "아직 저장하지 않은 메모입니다.";

        saveDraft();
    }

    renderSavedMemos();

    memoStorageMessage.textContent =
        `메모를 삭제했습니다. 현재 ${savedMemos.length}건이 저장되어 있습니다.`;

    memoStorageMessage.focus();
}


// 저장 메모 삭제 취소
function cancelDeleteMemo() {
    const trigger = deleteMemoTrigger;

    deleteMemoDialog.close();

    pendingDeleteMemoId = null;
    deleteMemoTrigger = null;

    if (trigger && trigger.isConnected) {
        trigger.focus();
    } else {
        memoStorageMessage.focus();
    }
}

// 취소 버튼
deleteMemoBack.addEventListener("click", cancelDeleteMemo);

// ESC 키를 이용한 삭제 취소
deleteMemoDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    cancelDeleteMemo();
});

// 삭제 확인 버튼
deleteMemoConfirm.addEventListener("click", () => {
    const memoId = pendingDeleteMemoId;

    deleteMemoDialog.close();

    pendingDeleteMemoId = null;
    deleteMemoTrigger = null;

    if (memoId !== null) {
        deleteSavedMemo(memoId);
    }
});


renderSavedMemos();
restoreDraft();
