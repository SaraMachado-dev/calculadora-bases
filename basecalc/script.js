import {
  addBaseNumbers,
  convertBase,
  generateExplanation,
  isValidBaseInput,
  removeInvalidCharacters,
  sanitizeInput,
} from './utils.js';

const elements = {
  conversionForm: document.getElementById('conversion-form'),
  originNumberInput: document.getElementById('input-number'),
  originBaseSelect: document.getElementById('input-base'),
  targetBaseSelect: document.getElementById('output-base'),
  userLevelSelect: document.getElementById('user-level'),
  conversionResult: document.getElementById('conversion-result'),
  conversionError: document.getElementById('conversion-error'),
  stepDetails: document.getElementById('step-details'),
  toggleStepsButton: document.getElementById('toggle-steps'),
  sumForm: document.getElementById('sum-form'),
  sumNumberAInput: document.getElementById('sum-number-1'),
  sumBaseASelect: document.getElementById('sum-base-1'),
  sumNumberBInput: document.getElementById('sum-number-2'),
  sumBaseBSelect: document.getElementById('sum-base-2'),
  sumTargetBaseSelect: document.getElementById('sum-destination-base'),
  sumResult: document.getElementById('sum-result'),
  sumError: document.getElementById('sum-error'),
};

const state = {
  showSteps: false,
};

function updateErrorMessage(target, message) {
  target.textContent = message;
}

function clearNotifications() {
  elements.conversionError.textContent = '';
  elements.sumError.textContent = '';
}

function renderConversionText(text) {
  elements.conversionResult.textContent = text;
}

function renderSumText(text) {
  elements.sumResult.textContent = text;
}

function enforceInputPattern(event, baseSelect) {
  event.target.value = removeInvalidCharacters(event.target.value, Number(baseSelect.value));
}

function handleConversionSubmit(event) {
  event.preventDefault();
  clearNotifications();

  const value = sanitizeInput(elements.originNumberInput.value);
  const sourceBase = Number(elements.originBaseSelect.value);
  const targetBase = Number(elements.targetBaseSelect.value);

  if (!value) {
    updateErrorMessage(elements.conversionError, 'Por favor, insira um número antes de converter.');
    renderConversionText('Entrada vazia.');
    return;
  }

  if (!isValidBaseInput(value, sourceBase)) {
    updateErrorMessage(elements.conversionError, `Formato inválido para base ${sourceBase}.`);
    renderConversionText('Verifique o valor inserido.');
    return;
  }

  const convertedValue = convertBase(value, sourceBase, targetBase);
  if (convertedValue === null) {
    updateErrorMessage(elements.conversionError, 'Erro na conversão. Verifique as bases e tente novamente.');
    renderConversionText('Conversão falhou.');
    return;
  }

  renderConversionText(`${value} (base ${sourceBase}) → ${convertedValue} (base ${targetBase})`);
  updateStepDetails(value, sourceBase, targetBase, elements.userLevelSelect.value);
}

function handleSumSubmit(event) {
  event.preventDefault();
  clearNotifications();

  const valueA = sanitizeInput(elements.sumNumberAInput.value);
  const baseA = Number(elements.sumBaseASelect.value);
  const valueB = sanitizeInput(elements.sumNumberBInput.value);
  const baseB = Number(elements.sumBaseBSelect.value);
  const targetBase = Number(elements.sumTargetBaseSelect.value);

  if (!valueA || !valueB) {
    updateErrorMessage(elements.sumError, 'Por favor, preencha os dois números para somar.');
    renderSumText('Entrada incompleta.');
    return;
  }

  if (!isValidBaseInput(valueA, baseA) || !isValidBaseInput(valueB, baseB)) {
    updateErrorMessage(elements.sumError, 'Um ou mais valores não são válidos na base selecionada.');
    renderSumText('Verifique os valores inseridos.');
    return;
  }

  const result = addBaseNumbers(valueA, baseA, valueB, baseB, targetBase);
  if (result === null) {
    updateErrorMessage(elements.sumError, 'Não foi possível calcular a soma. Confira os dados.');
    renderSumText('Cálculo falhou.');
    return;
  }

  renderSumText(`${valueA} (base ${baseA}) + ${valueB} (base ${baseB}) = ${result} (base ${targetBase})`);
}

function updateStepDetails(value, sourceBase, targetBase, level) {
  if (!state.showSteps) {
    return;
  }

  elements.stepDetails.classList.remove('visually-hidden');
  elements.stepDetails.setAttribute('aria-hidden', 'false');
  elements.stepDetails.innerHTML = generateExplanation(value, sourceBase, targetBase, level);
}

function toggleStepDetails() {
  state.showSteps = !state.showSteps;

  elements.toggleStepsButton.setAttribute('aria-pressed', String(state.showSteps));
  elements.toggleStepsButton.textContent = state.showSteps ? 'Ocultar passo a passo' : 'Mostrar passo a passo';
  elements.stepDetails.classList.toggle('visually-hidden', !state.showSteps);
  elements.stepDetails.setAttribute('aria-hidden', String(!state.showSteps));

  if (!state.showSteps) {
    return;
  }

  const value = sanitizeInput(elements.originNumberInput.value);
  const sourceBase = Number(elements.originBaseSelect.value);
  const targetBase = Number(elements.targetBaseSelect.value);
  const level = elements.userLevelSelect.value;

  if (value && isValidBaseInput(value, sourceBase)) {
    elements.stepDetails.innerHTML = generateExplanation(value, sourceBase, targetBase, level);
  } else {
    elements.stepDetails.innerHTML = '<p>Preencha um número válido para ver o passo a passo.</p>';
  }
}

function attachEvents() {
  elements.originNumberInput.addEventListener('input', (event) => enforceInputPattern(event, elements.originBaseSelect));
  elements.sumNumberAInput.addEventListener('input', (event) => enforceInputPattern(event, elements.sumBaseASelect));
  elements.sumNumberBInput.addEventListener('input', (event) => enforceInputPattern(event, elements.sumBaseBSelect));

  elements.originBaseSelect.addEventListener('change', () => {
    elements.originNumberInput.value = sanitizeInput(elements.originNumberInput.value);
    enforceInputPattern({ target: elements.originNumberInput }, elements.originBaseSelect);
  });

  elements.userLevelSelect.addEventListener('change', () => {
    if (state.showSteps) {
      const value = sanitizeInput(elements.originNumberInput.value);
      const sourceBase = Number(elements.originBaseSelect.value);
      const targetBase = Number(elements.targetBaseSelect.value);
      if (value && isValidBaseInput(value, sourceBase)) {
        updateStepDetails(value, sourceBase, targetBase, elements.userLevelSelect.value);
      }
    }
  });

  elements.sumBaseASelect.addEventListener('change', () => {
    elements.sumNumberAInput.value = sanitizeInput(elements.sumNumberAInput.value);
    enforceInputPattern({ target: elements.sumNumberAInput }, elements.sumBaseASelect);
  });

  elements.sumBaseBSelect.addEventListener('change', () => {
    elements.sumNumberBInput.value = sanitizeInput(elements.sumNumberBInput.value);
    enforceInputPattern({ target: elements.sumNumberBInput }, elements.sumBaseBSelect);
  });

  elements.conversionForm.addEventListener('submit', handleConversionSubmit);
  elements.sumForm.addEventListener('submit', handleSumSubmit);
  elements.toggleStepsButton.addEventListener('click', toggleStepDetails);
}

function initializeApp() {
  elements.toggleStepsButton.setAttribute('aria-pressed', 'false');
  elements.stepDetails.setAttribute('aria-hidden', 'true');
  attachEvents();
}

initializeApp();
