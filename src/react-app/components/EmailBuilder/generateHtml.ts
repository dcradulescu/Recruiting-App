import { Section, Block } from "./types";

export function generateEmailHtml(
  sections: Section[],
  globalStyles: any
): string {
  const renderBlock = (block: Block): string => {
    const blockStyle = `
      padding: ${block.style.padding || '12px'};
      margin: ${block.style.margin || '0'};
      background-color: ${block.style.backgroundColor || 'transparent'};
      border-radius: ${block.style.borderRadius || '0'};
      text-align: ${block.style.textAlign || 'left'};
    `;

    switch (block.type) {
      case 'heading':
        return `
          <h2 style="${blockStyle} font-size: ${block.style.fontSize || '24px'}; font-weight: ${block.style.fontWeight || '600'}; color: ${block.style.color || '#18181b'}; margin: 0; line-height: ${block.style.lineHeight || '1.3'};">
            ${block.content.text || 'Heading Text'}
          </h2>
        `;

      case 'text':
        return `
          <p style="${blockStyle} font-size: ${block.style.fontSize || '16px'}; color: ${block.style.color || '#3f3f46'}; margin: 0; line-height: ${block.style.lineHeight || '1.6'};">
            ${block.content.text || 'Enter your text here...'}
          </p>
        `;

      case 'image':
        const img = `<img src="${block.content.url || ''}" alt="${block.content.alt || 'Image'}" style="max-width: 100%; height: auto; border-radius: ${block.style.borderRadius || '0'}; border: ${block.style.border || 'none'}; display: block;" />`;
        return `
          <div style="${blockStyle}">
            ${block.content.link ? `<a href="${block.content.link}">${img}</a>` : img}
          </div>
        `;

      case 'button':
        return `
          <div style="${blockStyle}">
            <a href="${block.content.url || '#'}" style="display: inline-block; padding: 12px 32px; background-color: ${block.style.backgroundColor || '#1a5a96'}; color: ${block.style.color || '#ffffff'}; text-decoration: none; border-radius: ${block.style.borderRadius || '6px'}; font-size: ${block.style.fontSize || '16px'}; font-weight: ${block.style.fontWeight || '600'};">
              ${block.content.text || 'Click Here'}
            </a>
          </div>
        `;

      case 'divider':
        return `
          <div style="${blockStyle}">
            <hr style="border: none; border-top: ${block.content.thickness || '1'}px ${block.content.style || 'solid'} ${block.style.color || '#e4e4e7'}; margin: 0;" />
          </div>
        `;

      case 'spacer':
        return `<div style="height: ${block.content.height || '20'}px;"></div>`;

      case 'social':
        const links = (block.content.links || []).map((link: any) => `
          <a href="${link.url}" style="display: inline-block; width: 36px; height: 36px; background-color: #4b5563; border-radius: 50%; text-align: center; line-height: 36px; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; margin: 0 6px;">
            ${link.platform.charAt(0).toUpperCase()}
          </a>
        `).join('');
        
        return `
          <div style="${blockStyle}">
            <div style="display: flex; gap: 12px; justify-content: ${block.style.textAlign || 'center'};">
              ${links}
            </div>
          </div>
        `;

      case 'video':
        return `
          <div style="${blockStyle}">
            <a href="${block.content.url || '#'}" style="display: block; position: relative;">
              <img src="${block.content.thumbnail || ''}" alt="Video thumbnail" style="max-width: 100%; height: auto; border-radius: ${block.style.borderRadius || '8px'};" />
              <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 64px; height: 64px; background-color: rgba(0,0,0,0.7); border-radius: 50%;">
                <div style="width: 0; height: 0; border-left: 16px solid white; border-top: 10px solid transparent; border-bottom: 10px solid transparent; margin: 22px 0 0 28px;"></div>
              </div>
            </a>
          </div>
        `;

      case 'html':
        return block.content.html || '<p>Custom HTML</p>';

      default:
        return '';
    }
  };

  const renderSection = (section: Section): string => {
    const sectionStyle = `
      background-color: ${section.style.backgroundColor || 'transparent'};
      padding: ${section.style.padding || '20px'};
    `;

    if (section.columns === 1) {
      const blocksHtml = section.blocks.map(block => renderBlock(block)).join('\n');
      return `<div style="${sectionStyle}">${blocksHtml}</div>`;
    } else {
      // Multi-column layout using tables for email compatibility
      const columnWidth = `${100 / section.columns}%`;
      const columns = Array.from({ length: section.columns }).map((_, colIdx) => {
        const blocksInColumn = section.blocks.filter((_, idx) => idx % section.columns === colIdx);
        const blocksHtml = blocksInColumn.map(block => renderBlock(block)).join('\n');
        return `
          <td valign="top" width="${columnWidth}" style="padding: 0 10px;">
            ${blocksHtml}
          </td>
        `;
      }).join('');

      return `
        <div style="${sectionStyle}">
          <table cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>${columns}</tr>
          </table>
        </div>
      `;
    }
  };

  const sectionsHtml = sections.map(section => renderSection(section)).join('\n');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Email Template</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: ${globalStyles.fontFamily || 'Arial, sans-serif'};
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    table {
      border-collapse: collapse;
    }
    img {
      border: 0;
      outline: none;
      text-decoration: none;
      -ms-interpolation-mode: bicubic;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${globalStyles.backgroundColor || '#f5f5f5'};">
  <table cellpadding="0" cellspacing="0" border="0" width="100%">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: ${globalStyles.contentWidth || '600px'};">
          <tr>
            <td>
              ${sectionsHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
