# Data Format Converter & XSD Validator

A lightweight web application built with Node.js and Express to convert data between **JSON**, **XML**, **YAML**, and **XSD**, and validate XML documents against XSD schemas — styled with a retro Super Mario theme.

## Features

- **Bidirectional Conversion:** Convert seamlessly between JSON, XML, and YAML.
- **Dynamic XSD Generation:** Automatically generate XML Schema (`.xsd`) definitions from your input data, supporting primitive types, arrays, attributes, and mixed text+attribute elements (`<xs:simpleContent>`).
- **XSD Validator:** Validate XML documents against XSD schemas with clear, line-by-line error reporting.
- **File Upload Support:** Load local `.xml` and `.xsd` files directly into the validator editors.

## Tech Stack

- **Backend:** Node.js, Express
- **Frontend:** HTML, CSS, JavaScript
- **Libraries:**
  - `fast-xml-parser`
  - `js-yaml`
  - `xmllint-wasm`

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/Lakhal2005/data-format-converter.git](https://github.com/Lakhal2005/data-format-converter.git)
   cd data-format-converter