document.addEventListener('DOMContentLoaded', () => {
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
        if (!input) return;

        input.addEventListener('input', runConversion);

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const next = inputsOrder[index + 1];
                if (next) next.focus();
            }
        });
    });
});
