/**
 * Google Apps Script para recibir datos del formulario de contacto
 * y guardarlos en Google Sheets
 */

/**
 * Obtiene la hoja activa desde Script Properties (SHEET_ID) o el Spreadsheet vinculado
 */
function getTargetSheet() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty('SHEET_ID');
  const spreadsheet = sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!spreadsheet) {
    throw new Error('No se encontró SHEET_ID en Script Properties ni un Spreadsheet vinculado.');
  }

  return spreadsheet.getActiveSheet();
}

/**
 * Función principal que maneja las peticiones POST
 */
function doPost(e) {
  try {
    // Parsear los datos JSON recibidos
    const data = JSON.parse(e.postData.contents);

    // Validación opcional de secreto compartido configurado en Script Properties
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('GOOGLE_SCRIPT_SECRET');
    if (expectedSecret && data.secret !== expectedSecret) {
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          message: 'No autorizado'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Validar que los datos requeridos estén presentes
    if (!data.name || !data.email || !data.message) {
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          message: 'Faltan campos requeridos'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Abrir la hoja de cálculo
    const sheet = getTargetSheet();
    
    // Crear timestamp
    const timestamp = new Date();
    
    // Preparar los datos para insertar
    const rowData = [
      timestamp,           // Timestamp
      data.name,          // Nombre
      data.email,         // Email
      data.company || '', // Empresa (opcional)
      data.message        // Mensaje
    ];
    
    // Insertar los datos en una nueva fila
    sheet.appendRow(rowData);
    
    // Respuesta exitosa
    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        message: `¡Gracias ${data.name}! Tu mensaje ha sido enviado correctamente.`
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Manejo de errores
    console.error('Error al procesar el formulario:', error);
    
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: 'Error interno del servidor. Inténtalo de nuevo.'
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Función para manejar peticiones GET (opcional, para testing)
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      message: 'Endpoint activo. Usa POST para enviar datos del formulario.'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Función para configurar los headers CORS
 */
function setupSheet() {
  const sheet = getTargetSheet();
  
  // Verificar si ya existen headers
  const headers = sheet.getRange(1, 1, 1, 5).getValues()[0];
  
  if (!headers[0]) {
    // Agregar headers si no existen
    const headerRow = ['Timestamp', 'Nombre', 'Email', 'Empresa', 'Mensaje'];
    sheet.getRange(1, 1, 1, 5).setValues([headerRow]);
    
    // Formatear headers
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
    sheet.getRange(1, 1, 1, 5).setBackground('#4285f4');
    sheet.getRange(1, 1, 1, 5).setFontColor('white');
  }
}