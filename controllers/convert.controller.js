const { convert } = require('../services/converter.service');
const { validateXmlWithXsd } = require('../services/xsd.service');

/**
 * Handle POST /api/convert requests.
 */
function convertData(req, res) {
  const { data, sourceFormat, targetFormat } = req.body;

  if (!data || typeof data !== 'string' || !data.trim()) {
    return res.status(400).json({ error: 'Input data is required.' });
  }

  if (!sourceFormat || !targetFormat) {
    return res.status(400).json({ error: 'Both sourceFormat and targetFormat are required.' });
  }

  if (sourceFormat.toLowerCase() === targetFormat.toLowerCase()) {
    return res.status(400).json({ error: 'Source and target formats must be different.' });
  }

  try {
    const result = convert(data, sourceFormat, targetFormat);
    return res.status(200).json({ result });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

/**
 * Handle POST /api/validate-xsd requests.
 */
async function validateXsdData(req, res) {
  const { xmlData, xsdData } = req.body;

  if (!xmlData || typeof xmlData !== 'string' || !xmlData.trim()) {
    return res.status(400).json({ error: 'XML data is required.' });
  }

  if (!xsdData || typeof xsdData !== 'string' || !xsdData.trim()) {
    return res.status(400).json({ error: 'XSD schema is required.' });
  }

  try {
    const validation = await validateXmlWithXsd(xmlData, xsdData);
    return res.status(200).json(validation);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

module.exports = { convertData, validateXsdData };