const { validateXML } = require('xmllint-wasm');

/**
 * Infer XSD primitive type from a JavaScript value.
 */
function inferXsdType(value) {
  if (typeof value === 'boolean') return 'xs:boolean';
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'xs:integer' : 'xs:decimal';
  }
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'xs:date';
    if (value === 'true' || value === 'false') return 'xs:boolean';
    if (/^-?\d+$/.test(value)) return 'xs:integer';
    if (/^-?\d+\.\d+$/.test(value)) return 'xs:decimal';
  }
  return 'xs:string';
}

/**
 * Recursively build an <xs:element> definition from a JS object/value.
 */
function buildElement(name, value, indent = '  ', isArrayItem = false) {
  const maxOccursAttr = isArrayItem ? ' minOccurs="0" maxOccurs="unbounded"' : '';

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return `${indent}<xs:element name="${name}" type="xs:string"${maxOccursAttr}/>\n`;
    }
    return buildElement(name, value[0], indent, true);
  }

 if (value !== null && typeof value === 'object') {
    const attributes = [];
    const children = [];
    let hasText = false;
    let textValue = null;

    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('@_')) {
        attributes.push({ name: key.slice(2), value: val });
      } else if (key === '#text') {
        hasText = true;
        textValue = val;
      } else {
        children.push({ name: key, value: val });
      }
    }

    let xml = `${indent}<xs:element name="${name}"${maxOccursAttr}>\n`;
    xml += `${indent}  <xs:complexType>\n`;

    // Case 1: Text content + attributes (e.g. <head active="true">Dr. Amrani</head>)
    if (hasText && children.length === 0) {
      const baseType = inferXsdType(textValue);
      xml += `${indent}    <xs:simpleContent>\n`;
      xml += `${indent}      <xs:extension base="${baseType}">\n`;
      for (const attr of attributes) {
        const attrType = inferXsdType(attr.value);
        xml += `${indent}        <xs:attribute name="${attr.name}" type="${attrType}"/>\n`;
      }
      xml += `${indent}      </xs:extension>\n`;
      xml += `${indent}    </xs:simpleContent>\n`;
    } else {
      // Case 2: Nested child elements + optional attributes
      if (children.length > 0) {
        xml += `${indent}    <xs:sequence>\n`;
        for (const child of children) {
          xml += buildElement(child.name, child.value, indent + '      ');
        }
        xml += `${indent}    </xs:sequence>\n`;
      }

      for (const attr of attributes) {
        const attrType = inferXsdType(attr.value);
        xml += `${indent}    <xs:attribute name="${attr.name}" type="${attrType}"/>\n`;
      }
    }

    xml += `${indent}  </xs:complexType>\n`;
    xml += `${indent}</xs:element>\n`;
    return xml;
  }

  const type = inferXsdType(value);
  return `${indent}<xs:element name="${name}" type="${type}"${maxOccursAttr}/>\n`;
}

/**
 * Generate an XSD schema string from a parsed JavaScript object.
 */
function generateXsdFromObject(obj) {
  let xsd = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xsd += '<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">\n';

  for (const [key, value] of Object.entries(obj)) {
    if (key === '?xml') continue;
    xsd += buildElement(key, value, '  ');
  }

  xsd += '</xs:schema>\n';
  return xsd;
}

/**
 * Validate an XML string against an XSD schema string using xmllint-wasm.
 */
async function validateXmlWithXsd(xmlData, xsdData) {
  const result = await validateXML({
    xml: [{ fileName: 'input.xml', contents: xmlData }],
    schema: [xsdData]
  });

  if (result.valid) {
    return { valid: true, errors: [] };
  }

  const errors = (result.errors || []).map((err) => ({
    line: err.loc?.lineNumber ?? null,
    message: err.message
  }));

  return { valid: false, errors };
}

module.exports = { generateXsdFromObject, validateXmlWithXsd };