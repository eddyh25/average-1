const DEFAULT_SUBJECTS = [
    { name: 'Christian Education', max: 10 },
    { name: 'Arabic', max: 30 },
    { name: 'English', max: 30 },
    { name: 'French', max: 30 },
    { name: 'Sociology', max: 10 },
    { name: 'Economics', max: 10 },
    { name: 'Civics', max: 10 },
    { name: 'History', max: 10 },
    { name: 'Geography', max: 10 },
    { name: 'Math', max: 70 },
    { name: 'Physics', max: 70 },
    { name: 'Chemistry', max: 40 },
    { name: 'Biology', max: 30 },
    { name: 'ICT', max: 10 },
    { name: 'philosophy', max: 20 },
    { name: 'Physical Education', max: 10 }
];

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const subjectRowsContainer = document.getElementById('subject-rows-container');
    const totalMaxDisplay = document.getElementById('total-max');
    const totalDailyDisplay = document.getElementById('total-daily');
    const totalMidDisplay = document.getElementById('total-mid');
    const totalWeightedDisplay = document.getElementById('total-weighted');
    const convDailyDisplay = document.getElementById('conv-daily');
    const convMidDisplay = document.getElementById('conv-mid');
    const convWeightedDisplay = document.getElementById('conv-weighted');
    const totalPercentDisplay = document.getElementById('total-percent-display');
    const gainedTotalDisplay = document.getElementById('gained-total-display');
    const dailyAvgDisplay = document.getElementById('daily-avg-display');
    const midAvgDisplay = document.getElementById('mid-avg-display');

    // Failure Report Elements
    const dailyFailCount = document.getElementById('daily-fail-count');
    const examFailCount = document.getElementById('exam-fail-count');
    const overallFailCount = document.getElementById('overall-fail-count');
    const dailyFailList = document.getElementById('daily-fail-list');
    const examFailList = document.getElementById('exam-fail-list');
    const overallFailList = document.getElementById('overall-fail-list');

    // Modal Elements
    const editModal = document.getElementById('edit-modal');
    const editSubjectsBtn = document.getElementById('edit-subjects-btn');
    const closeModalBtn = document.getElementById('close-modal');
    const resetDefaultsBtn = document.getElementById('reset-defaults-btn');
    const saveSubjectsBtn = document.getElementById('save-subjects-btn');
    const addSubjectRowBtn = document.getElementById('add-subject-row-btn');
    const editSubjectsList = document.getElementById('edit-subjects-list');

    // Controls
    const clearBtn = document.getElementById('clear-btn');

    // State
    let currentSubjects = JSON.parse(localStorage.getItem('subjectsList')) || [...DEFAULT_SUBJECTS];

    // Rendering Logic
    function renderSubjects() {
        const savedGrades = JSON.parse(localStorage.getItem('reportCardGrades')) || {};

        subjectRowsContainer.innerHTML = currentSubjects.map(s => `
            <div class="subject-row">
                <div class="col-subject">${s.name}</div>
                <div class="col-max">${s.max}</div>
                <input type="number" class="s-daily" placeholder="0" value="${savedGrades[s.name]?.daily || ''}">
                <input type="number" class="s-mid" placeholder="0" value="${savedGrades[s.name]?.mid || ''}">
                <div class="s-weighted-display">0.0</div>
            </div>
        `).join('');

        initListeners();
        calculateTotals();
    }

    function renderEditList() {
        editSubjectsList.innerHTML = currentSubjects.map((s, idx) => `
            <div class="edit-item">
                <input type="text" class="edit-name" value="${s.name}" placeholder="Subject Name">
                <input type="number" class="edit-max" value="${s.max}" placeholder="Max Grade">
                <button class="remove-item-btn" data-index="${idx}">&times;</button>
            </div>
        `).join('');

        // Link remove buttons
        editSubjectsList.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                currentSubjects.splice(index, 1);
                renderEditList();
            });
        });
    }

    // Modal Actions
    editSubjectsBtn.addEventListener('click', () => {
        renderEditList();
        editModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => editModal.classList.add('hidden'));

    addSubjectRowBtn.addEventListener('click', () => {
        currentSubjects.push({ name: '', max: 20 });
        renderEditList();
    });

    resetDefaultsBtn.addEventListener('click', () => {
        if (confirm('Reset all subjects to default? Custom subjects will be lost.')) {
            currentSubjects = [...DEFAULT_SUBJECTS];
            renderEditList();
        }
    });

    saveSubjectsBtn.addEventListener('click', () => {
        const items = editSubjectsList.querySelectorAll('.edit-item');
        const newList = Array.from(items).map(item => ({
            name: item.querySelector('.edit-name').value.trim() || 'Unnamed',
            max: parseFloat(item.querySelector('.edit-max').value) || 0
        }));

        currentSubjects = newList;
        localStorage.setItem('subjectsList', JSON.stringify(currentSubjects));
        editModal.classList.add('hidden');
        renderSubjects();
    });

    // Actions Menu Logic
    const menuTrigger = document.getElementById('menu-trigger');
    const dropdownMenu = document.getElementById('dropdown-menu');

    if (menuTrigger && dropdownMenu) {
        menuTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('hidden');
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!menuTrigger.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.add('hidden');
            }
        });

        // Close after clicking an item
        dropdownMenu.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                dropdownMenu.classList.add('hidden');
            });
        });
    }

    // Export PDF Trigger
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Clear All Trigger
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all grades?')) {
                document.querySelectorAll('.subject-row input').forEach(input => {
                    input.value = '';
                    input.classList.remove('pass', 'fail');
                });
                document.querySelectorAll('.s-weighted-display').forEach(el => {
                    el.textContent = '0.0';
                    el.classList.remove('pass', 'fail');
                });
                localStorage.removeItem('reportCardGrades');
                calculateTotals();
            }
        });
    }

    // Theme Switch
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        if (themeToggle) themeToggle.checked = true;
    }
    themeToggle.addEventListener('change', () => {
        body.classList.toggle('dark-mode', themeToggle.checked);
        localStorage.setItem('theme', themeToggle.checked ? 'dark' : 'light');
    });

    // Dropdowns
    const dropdowns = [
        { btn: document.getElementById('daily-fail-trigger'), list: dailyFailList },
        { btn: document.getElementById('exam-fail-trigger'), list: examFailList },
        { btn: document.getElementById('overall-fail-trigger'), list: overallFailList }
    ];
    dropdowns.forEach(({ btn, list }) => {
        if (btn && list) {
            btn.addEventListener('click', () => {
                list.classList.toggle('hidden');
                btn.parentElement.classList.toggle('active');
            });
        }
    });

    // Core Logic
    function initListeners() {
        document.querySelectorAll('.subject-row').forEach(row => {
            row.querySelectorAll('input').forEach(input => {
                input.addEventListener('input', () => {
                    validateInput(input, row);
                    calculateTotals();
                    saveGrades();
                });

                // Enter key vertical navigation
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const currentClass = input.className.split(' ').filter(c => c.startsWith('s-'))[0];
                        const nextRow = row.nextElementSibling;
                        if (nextRow) {
                            const targetInput = nextRow.querySelector(`.${currentClass}`);
                            if (targetInput) targetInput.focus();
                        }
                    }
                });
            });
        });
    }

    function validateInput(input, row) {
        const max = parseFloat(row.querySelector('.col-max').textContent) || 0;
        let val = parseFloat(input.value);

        if (!isNaN(val)) {
            if (val < 0) input.value = val = 0;
            else if (val > max) input.value = val = max;
        }

        if (isNaN(val)) {
            input.classList.remove('pass', 'fail');
        } else {
            const threshold = max * 0.6;
            input.classList.toggle('fail', val < threshold);
            input.classList.toggle('pass', val >= threshold);
        }
    }

    function calculateTotals() {
        const rows = document.querySelectorAll('.subject-row');
        let tMax = 0, tDaily = 0, tMid = 0, tWeighted = 0;
        let dailyFails = [], examFails = [], weightedFails = [];

        rows.forEach(row => {
            const subjectName = row.querySelector('.col-subject').textContent;
            const maxVal = parseFloat(row.querySelector('.col-max').textContent) || 0;
            const dailyVal = parseFloat(row.querySelector('.s-daily').value);
            const midVal = parseFloat(row.querySelector('.s-mid').value);

            const dVal = isNaN(dailyVal) ? 0 : dailyVal;
            const mVal = isNaN(midVal) ? 0 : midVal;
            const wVal = (dVal * 0.6) + (mVal * 0.4);

            const display = row.querySelector('.s-weighted-display');
            display.textContent = wVal.toFixed(1);

            if (isNaN(dailyVal) && isNaN(midVal)) {
                display.classList.remove('pass', 'fail');
            } else {
                display.classList.toggle('fail', wVal < maxVal * 0.6);
                display.classList.toggle('pass', wVal >= maxVal * 0.6);
            }

            if (!isNaN(dailyVal) && dailyVal < maxVal * 0.6) dailyFails.push({ name: subjectName, grade: dailyVal, max: maxVal });
            if (!isNaN(midVal) && midVal < maxVal * 0.6) examFails.push({ name: subjectName, grade: midVal, max: maxVal });
            if (!isNaN(dailyVal) || !isNaN(midVal)) {
                if (wVal < maxVal * 0.6) weightedFails.push({ name: subjectName, grade: wVal.toFixed(1), max: maxVal });
            }

            tMax += maxVal;
            tDaily += dVal;
            tMid += mVal;
            tWeighted += wVal;
        });

        totalMaxDisplay.textContent = tMax;
        totalDailyDisplay.textContent = tDaily.toFixed(1);
        totalMidDisplay.textContent = tMid.toFixed(1);
        totalWeightedDisplay.textContent = tWeighted.toFixed(1);

        if (tMax > 0) {
            totalPercentDisplay.textContent = ((tWeighted / tMax) * 100).toFixed(1) + '%';
            gainedTotalDisplay.textContent = `${tWeighted.toFixed(1)} / ${tMax.toFixed(1)}`;
            convDailyDisplay.textContent = ((tDaily / tMax) * 20).toFixed(2);
            convMidDisplay.textContent = ((tMid / tMax) * 20).toFixed(2);
            convWeightedDisplay.textContent = ((tWeighted / tMax) * 20).toFixed(2);
            dailyAvgDisplay.textContent = ((tDaily / tMax) * 100).toFixed(1) + '%';
            midAvgDisplay.textContent = ((tMid / tMax) * 100).toFixed(1) + '%';
        }

        updateFailureReport(dailyFails, examFails, weightedFails);
    }

    function updateFailureReport(dailyFails, examFails, weightedFails) {
        dailyFailCount.textContent = dailyFails.length;
        examFailCount.textContent = examFails.length;
        overallFailCount.textContent = weightedFails.length;

        const populateList = (el, list) => {
            el.innerHTML = list.length > 0
                ? list.map(f => `<div class="fail-item"><span>${f.name}</span> <span class="fail-item-grade">${f.grade} / ${f.max}</span></div>`).join('')
                : '<div class="fail-item">No failures tracked</div>';
        };
        populateList(dailyFailList, dailyFails);
        populateList(examFailList, examFails);
        populateList(overallFailList, weightedFails);
    }

    function saveGrades() {
        const grades = {};
        document.querySelectorAll('.subject-row').forEach(row => {
            grades[row.querySelector('.col-subject').textContent] = {
                daily: row.querySelector('.s-daily').value,
                mid: row.querySelector('.s-mid').value
            };
        });
        localStorage.setItem('reportCardGrades', JSON.stringify(grades));
    }

    // Grade Converter Logic
    const convScoreInput = document.getElementById('conv-score');
    const convFromInput = document.getElementById('conv-from');
    const convToInput = document.getElementById('conv-to');
    const convOutput = document.getElementById('conv-output');
    const convClearBtn = document.getElementById('conv-clear-btn');

    function runConversion() {
        const score = parseFloat(convScoreInput.value);
        const from = parseFloat(convFromInput.value);
        const to = parseFloat(convToInput.value);

        if (!isNaN(score) && !isNaN(from) && !isNaN(to) && from !== 0) {
            const result = (score / from) * to;
            convOutput.textContent = result.toFixed(2);
        } else {
            convOutput.textContent = '0.00';
        }
    }

    if (convClearBtn) {
        convClearBtn.addEventListener('click', () => {
            convScoreInput.value = '';
            convFromInput.value = '';
            convToInput.value = '';
            convOutput.textContent = '0.00';
        });
    }

    const inputsOrder = [convScoreInput, convFromInput, convToInput];
    inputsOrder.forEach((input, index) => {
        input.addEventListener('input', runConversion);

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const next = inputsOrder[index + 1];
                if (next) next.focus();
            }
        });
    });

    // Init
    renderSubjects();
});
