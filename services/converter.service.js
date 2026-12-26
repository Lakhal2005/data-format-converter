const { XMLParser, XMLBuilder, XMLValidator } = require('fast-xml-parser');
const yaml = require('js-yaml');
const { generateXsdFromObject } = require('./xsd.service');

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_'
});

const xmlBuilder = new XMLBuilder({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  format: true
});

/**
 * Parse input string into a JavaScript object.
 */
function parseInput(data, format) {
  switch (format.toLowerCase()) {
    case 'json':
      return JSON.parse(data);

    case 'xml': {
      const validation = XMLValidator.validate(data);
      if (validation !== true) {
        throw new Error(`Invalid XML: ${validation.err.msg}`);
      }
      return xmlParser.parse(data);
    }

    case 'yaml':
      return yaml.load(data);

    default:
      throw new Error(`Unsupported source format: ${format}`);
  }
}

/**
 * Stringify a JavaScript object into the target format.
 */
function stringifyOutput(obj, format) {
  switch (format.toLowerCase()) {
    case 'json':
      return JSON.stringify(obj, null, 2);

    case 'xml':
      return xmlBuilder.build(obj);

    case 'yaml':
      return yaml.dump(obj, { indent: 2 });

    case 'xsd':
      return generateXsdFromObject(obj);

    default:
      throw new Error(`Unsupported target format: ${format}`);
  }
}

/**
 * Convert data from sourceFormat to targetFormat via a JS object.
 */
function convert(data, sourceFormat, targetFormat) {
  const jsObject = parseInput(data, sourceFormat);
  return stringifyOutput(jsObject, targetFormat);
}

module.exports = { convert };