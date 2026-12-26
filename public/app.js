let sourceFormat = 'json';
let targetFormat = 'xml';

const sourceButtons = document.querySelectorAll('.source-btn');
const targetButtons = document.querySelectorAll('.target-btn');
const inputData = document.getElementById('inputData');
const outputData = document.getElementById('outputData');
const convertBtn = document.getElementById('convertBtn');
const errorMsg = document.getElementById('errorMsg');

const valXmlInput = document.getElementById('valXmlInput');
const valXsdInput = document.getElementById('valXsdInput');
const validateBtn = document.getElementById('validateBtn');
const validationResult = document.getElementById('validationResult');
const uploadXmlBtn = document.getElementById('uploadXmlBtn');
const xmlFileInput = document.getElementById('xmlFileInput');
const uploadXsdBtn = document.getElementById('uploadXsdBtn');
const xsdFileInput = document.getElementById('xsdFileInput');

/**
 * Bind a button and hidden file input to load file contents into a textarea.
 */
function setupFileUpload(button, fileInput, targetTextarea) {
  button.addEventListener('click', () => {
    fileInput.value = '';
    fileInput.click();
  });

  fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      targetTextarea.value = e.target.result;
    };
    reader.readAsText(file);
  });
}

setupFileUpload(uploadXmlBtn, xmlFileInput, valXmlInput);
setupFileUpload(uploadXsdBtn, xsdFileInput, valXsdInput);

// Handle source format button clicks
sourceButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    sourceButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sourceFormat = btn.dataset.format;
  });
});

// Handle target format button clicks
targetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    targetButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    targetFormat = btn.dataset.format;
  });
});

// Handle convert button click
convertBtn.addEventListener('click', async () => {
  errorMsg.textContent = '';
  outputData.value = '';

  const data = inputData.value;

  try {
    const response = await fetch('/api/convert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ data, sourceFormat, targetFormat })
    });

    const payload = await response.json();

    if (!response.ok) {
      errorMsg.textContent = payload.error || 'Conversion failed.';
      return;
    }

    outputData.value = payload.result;
  } catch (err) {
    errorMsg.textContent = 'Could not connect to the server.';
  }
});

// Handle XSD validation button click
validateBtn.addEventListener('click', async () => {
  validationResult.className = '';
  validationResult.textContent = '';

  const xmlData = valXmlInput.value;
  const xsdData = valXsdInput.value;

  try {
    const response = await fetch('/api/validate-xsd', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ xmlData, xsdData })
    });

    const payload = await response.json();

    if (!response.ok) {
      validationResult.className = 'status-invalid';
      validationResult.textContent = payload.error || 'Validation request failed.';
      return;
    }

    if (payload.valid) {
      validationResult.className = 'status-valid';
      validationResult.textContent = 'VALID: XML conforms to the XSD schema.';
    } else {
      validationResult.className = 'status-invalid';
      const errorLines = payload.errors
        .map((e) => (e.line ? `Line ${e.line}: ${e.message}` : e.message))
        .join('\n');
      validationResult.textContent = `INVALID:\n${errorLines}`;
    }
  } catch (err) {
    validationResult.className = 'status-invalid';
    validationResult.textContent = 'Could not connect to the server.';
  }
});