export const BASE_PATTERNS = {
  2: /^[0-1]*$/i,
  8: /^[0-7]*$/i,
  10: /^[0-9]*$/i,
  16: /^[0-9A-F]*$/i,
};

export function sanitizeInput(value) {
  return String(value).trim().toUpperCase();
}

export function isValidBaseInput(value, base) {
  const sanitized = sanitizeInput(value);
  return Boolean(sanitized) && BASE_PATTERNS[base].test(sanitized);
}

export function parseBaseValue(value, base) {
  const sanitized = sanitizeInput(value);
  const parsed = parseInt(sanitized, base);
  return Number.isNaN(parsed) ? null : parsed;
}

export function convertBase(value, fromBase, toBase) {
  const decimalValue = parseBaseValue(value, fromBase);
  return decimalValue === null ? null : decimalValue.toString(toBase).toUpperCase();
}

export function addBaseNumbers(valueA, baseA, valueB, baseB, targetBase) {
  const numberA = parseBaseValue(valueA, baseA);
  const numberB = parseBaseValue(valueB, baseB);
  if (numberA === null || numberB === null) {
    return null;
  }
  return (numberA + numberB).toString(targetBase).toUpperCase();
}

export function removeInvalidCharacters(value, base) {
  const sanitized = sanitizeInput(value);
  const pattern = BASE_PATTERNS[base];
  return sanitized
    .split('')
    .filter((character) => pattern.test(character))
    .join('');
}

function formatBaseNotation(value, base) {
  return `${value}<sub class="subscript">${base}</sub>`;
}

function formatPowerStep(digit, base, exponent) {
  return `${digit} × ${base}<sup>${exponent}</sup>`;
}

function formatDivisionLine(quantity, base, quotient, remainder) {
  return `${quantity} ÷ ${base} = ${quotient} resto ${remainder}`;
}

function formatLineList(lines) {
  return lines.map((line) => `<p>${line}</p>`).join('');
}

function buildBeginnerExplanation(value, fromBase, toBase, decimalValue, conversionLines, summaryLine) {
  return `
    <p>Cada número tem posições. Cada posição representa uma potência da base.</p>
    <p>O dígito mais à direita representa a potência <strong>0</strong>.</p>
    <p>Vamos calcular passo a passo:</p>
    ${formatLineList(conversionLines)}
    <p class="resultado-final">${summaryLine}</p>
    <p>Somando tudo, encontramos o valor final.</p>
  `;
}

function buildIntermediateExplanation(value, fromBase, toBase, decimalValue, conversionLines, summaryLine) {
  return `
    <p>Conversão simplificada de <strong>${formatBaseNotation(value, fromBase)}</strong> para base <strong>${toBase}</strong>:</p>
    ${formatLineList(conversionLines)}
    <p class="resultado-final">${summaryLine}</p>
  `;
}

function buildAdvancedExplanation(value, fromBase, toBase, decimalValue, summaryText) {
  return `
    <p><strong>${formatBaseNotation(value, fromBase)}</strong> = <strong>${formatBaseNotation(summaryText, toBase)}</strong></p>
  `;
}

function generateToDecimalSteps(value, fromBase, level) {
  const digits = value.split('');
  const conversions = digits.map((digit, index) => {
    const exponent = digits.length - 1 - index;
    const digitValue = parseInt(digit, fromBase);
    const result = digitValue * Math.pow(fromBase, exponent);
    const digitLabel = digitValue === 10 && /^[A-F]$/.test(digit) ? `${digit} (10)` : digit;
    return {
      line: `${formatPowerStep(digitLabel, fromBase, exponent)} = ${result}`,
      explanation: exponent === 0
        ? 'Qualquer número elevado a 0 vale 1.'
        : exponent === 1
        ? 'Aqui usamos a potência 1.'
        : `O número ${digit} está na posição ${exponent}, então multiplicamos por ${fromBase}<sup>${exponent}</sup>.`,
    };
  });

  const conversionLines = conversions.map((item) => `${item.line}<br/><small>${item.explanation}</small>`);
  const summaryLine = `${conversions.map((item) => item.line.split(' = ')[1]).join(' + ')} = ${digits.reduce((sum, digit, index) => {
    const exponent = digits.length - 1 - index;
    return sum + parseInt(digit, fromBase) * Math.pow(fromBase, exponent);
  }, 0)}`;

  if (level === 'iniciante') {
    return buildBeginnerExplanation(value, fromBase, toBase, null, conversionLines, summaryLine);
  }

  if (level === 'intermediario') {
    return buildIntermediateExplanation(value, fromBase, toBase, null, conversions.map((item) => item.line), summaryLine);
  }

  return buildAdvancedExplanation(value, fromBase, toBase, null, `${digits.map((digit, index) => `${digit}×${fromBase}<sup>${digits.length - 1 - index}</sup>`).join(' + ')} = ${parseInt(value, fromBase)}`);
}

function generateFromDecimalSteps(value, toBase, level) {
  const divisionSteps = [];
  let currentValue = Number(value);
  const digits = [];

  while (currentValue > 0) {
    const quotient = Math.floor(currentValue / toBase);
    const remainder = currentValue % toBase;
    divisionSteps.push(formatDivisionLine(currentValue, toBase, quotient, remainder));
    digits.unshift(remainder.toString(toBase).toUpperCase());
    currentValue = quotient;
  }

  if (divisionSteps.length === 0) {
    divisionSteps.push(formatDivisionLine(0, toBase, 0, 0));
    digits.push('0');
  }

  const result = digits.join('');

  if (level === 'iniciante') {
    return `
      <p>Vamos usar divisões sucessivas para encontrar cada dígito na nova base.</p>
      ${formatLineList(divisionSteps.map((line) => `${line} <small>O resto da divisão é o dígito que usamos na nova base.</small>`))}
      <p class="resultado-final">Resultado: ${value}<sub class="subscript">10</sub> = ${result}<sub class="subscript">${toBase}</sub></p>
    `;
  }

  if (level === 'intermediario') {
    return `
      ${formatLineList(divisionSteps)}
      <p class="resultado-final">Resultado: ${result}</p>
    `;
  }

  return buildAdvancedExplanation(value, 10, toBase, null, result);
}

function generateCrossBaseSteps(value, fromBase, toBase, level) {
  const decimalValue = parseBaseValue(value, fromBase);
  const intermediate = convertBase(value, fromBase, 10);
  const finalValue = convertBase(value, fromBase, toBase);

  if (level === 'iniciante') {
    return `
      <p>Primeiro vamos converter para decimal e depois para a base de destino.</p>
      <section>${generateToDecimalSteps(value, fromBase, 'iniciante')}</section>
      <section>${generateFromDecimalSteps(decimalValue.toString(), toBase, 'iniciante')}</section>
    `;
  }

  if (level === 'intermediario') {
    return `
      <p>Conversão via decimal:</p>
      <section>${generateToDecimalSteps(value, fromBase, 'intermediario')}</section>
      <section>${generateFromDecimalSteps(decimalValue.toString(), toBase, 'intermediario')}</section>
    `;
  }

  return `
    <p>${formatBaseNotation(value, fromBase)} = ${formatBaseNotation(intermediate, 10)} = ${formatBaseNotation(finalValue, toBase)}</p>
  `;
}

export function generateExplanation(value, fromBase, toBase, level = 'iniciante') {
  const sanitized = sanitizeInput(value);
  if (!isValidBaseInput(sanitized, fromBase)) {
    return '<p>Entrada inválida para o passo a passo.</p>';
  }

  const decimalValue = parseBaseValue(sanitized, fromBase);
  if (decimalValue === null) {
    return '<p>Não foi possível gerar o passo a passo para esta entrada.</p>';
  }

  if (fromBase === toBase) {
    return `<p>O valor já está na base de destino: ${formatBaseNotation(sanitized, fromBase)}</p>`;
  }

  if (fromBase !== 10 && toBase === 10) {
    return generateToDecimalSteps(sanitized, fromBase, level);
  }

  if (fromBase === 10 && toBase !== 10) {
    return generateFromDecimalSteps(sanitized, toBase, level);
  }

  return generateCrossBaseSteps(sanitized, fromBase, toBase, level);
}
