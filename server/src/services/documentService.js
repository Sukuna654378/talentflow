/**
 * Document Service for TalentFlow
 * Generates high-fidelity HTML templates matching strict corporate standards.
 */

class DocumentService {
  formatCurrency(value) {
    if (!value) return "0,00 MAD";
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value).replace(/\s/g, ' ') + " MAD";
  }

  sanitizeForPDF(text) {
    if (!text) return ''
    return text
      .replace(/\*\*/g, '')      // remove bold **
      .replace(/\*/g, '')        // remove italic *
      .replace(/##/g, '')        // remove headers ##
      .replace(/#/g, '')         // remove headers #
      .replace(/_{2,}/g, '')     // remove underline __
      .replace(/`{1,3}/g, '')    // remove code blocks
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // remove links
      .replace(/^\s*[-•]\s*/gm, '') // remove bullet points
      .replace(/\n{2,}/g, ' ')   // collapse multiple newlines
      .replace(/\n/g, ' ')       // replace newlines with space
      .trim()
  }

  generateAutoNejmaTemplate(candidate, approval) {
    const today = new Date().toLocaleDateString('fr-FR');
    const f = this.formatCurrency;
    const safeComments = this.sanitizeForPDF(approval.comments || 'Aucun commentaire.');

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    @page { size: A4; margin: 8mm; }
    * { -webkit-print-color-adjust: exact; box-sizing: border-box; }

    html, body { height: 277mm; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; color: #1e293b; font-size: 7.5pt; line-height: 1.3; }

    /* Full-page flex container */
    .page {
      min-height: calc(297mm - 20mm);
      max-height: 277mm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4px;
      background: white;
    }

    /* Header */
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; border-bottom: 1.5px solid #1e3a8a; padding-bottom: 4px; }
    .company-name { font-size: 12pt; font-weight: bold; color: #1e3a8a; letter-spacing: -0.5px; }
    .doc-title { text-align: center; flex: 1; }
    .doc-title h1 { margin: 0; font-size: 10pt; text-transform: uppercase; color: #171717; }
    .doc-title p { margin: 1px 0 0; font-size: 6pt; font-style: italic; color: #64748b; }

    .meta-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 6.5pt; gap: 4px; }
    .meta-field { background: #f1f5f9; padding: 2px 8px; border-radius: 3px; border: 1px solid #e2e8f0; flex: 1; text-align: center; }

    /* Sections grow to fill page */
    .section { margin-bottom: 4px; }
    .section-header { background: #1e3a8a; color: white; font-weight: bold; padding: 4px 7px; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.3px; }

    table { width: 100%; border-collapse: collapse; }
    tr { height: 18px; }
    td, th { border: 1px solid #e2e8f0; padding: 3px 5px; vertical-align: middle; font-size: 7.5px; }
    .label { background: #f8fafc; font-weight: bold; color: #374151; width: 60%; }
    .value { color: #ea580c; font-weight: 600; width: 40%; }

    tr:nth-child(even) { background: #fafafa; }
    .bold-row { background: #eff6ff !important; font-weight: bold; }
    .bold-row .value { color: #dc2626; }
    .spacer-row { height: 6px; background: transparent; border-color: transparent; }

    /* Comments section */
    .comments-box {
      border: 1px solid #e2e8f0;
      padding: 8px 10px;
      font-size: 7.5pt;
      min-height: 50px;
      background: #fafafa;
      color: #475569;
    }

    /* Signatures — pushed to bottom with margin-top: auto */
    .signatures-section { 
      margin-top: auto; 
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sig-grid { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid #e2e8f0; }
    .sig-col {
      border-right: 1px solid #e2e8f0;
      padding: 3px;
      min-height: 55px;
      display: flex;
      flex-direction: column;
      font-size: 7px;
    }
    .sig-col:last-child { border-right: none; }
    .sig-title { font-size: 6.5pt; font-weight: bold; text-align: center; padding-bottom: 4px; margin-bottom: 4px; border-bottom: 1px solid #e2e8f0; color: #1e3a8a; }
    .sig-placeholder { flex: 1; display: flex; align-items: center; justify-content: center; font-style: italic; color: #cbd5e1; font-size: 6.5px; }
    .sig-meta { font-size: 7px; line-height: 16px; color: #94a3b8; margin-top: 4px; }

    .footer { text-align: right; font-size: 6pt; color: #cbd5e1; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="page">
    <!-- HEADER -->
    <div class="header">
      <div class="company-name">TalentFlow</div>
      <div class="doc-title">
        <h1>Demande d'Approbation RH</h1>
        <p>Merci de renseigner tous les champs en couleur grise</p>
      </div>
    </div>

    <div class="meta-row">
      <div class="meta-field">Nature: <strong>${approval.nature_demande}</strong></div>
      <div class="meta-field">Budgétisé: <strong>${approval.is_budgeted ? 'Oui' : 'Non'}</strong></div>
      <div class="meta-field">Date: <strong>${new Date(approval.application_date).toLocaleDateString('fr-FR')}</strong></div>
    </div>

    <!-- SECTION 1 -->
    <div class="section">
      <div class="section-header">1. Informations générales</div>
      <table>
        <tr><td class="label">Nom du collaborateur</td><td class="value">${candidate.name}</td></tr>
        <tr><td class="label">Date d'embauche</td><td class="value">${today}</td></tr>
        <tr><td class="label">Date de naissance</td><td class="value">${candidate.date_naissance ? new Date(candidate.date_naissance).toLocaleDateString('fr-FR') : '--'}</td></tr>
        <tr><td class="label">Situation Familiale</td><td class="value">${approval.family_status || candidate.family_status || 'Célibataire'}</td></tr>
        <tr><td class="label">Personnes à charge</td><td class="value">${approval.dependents !== undefined ? approval.dependents : (candidate.dependents || 0)}</td></tr>
      </table>
    </div>

    <!-- SECTION 2 -->
    <div class="section">
      <div class="section-header">2. Informations organisationnelles</div>
      <table>
        <tr><td class="label">Site</td><td class="value">${approval.site || '--'}</td></tr>
        <tr><td class="label">Entité Organisationnelle</td><td class="value">${approval.entity || '--'}</td></tr>
        <tr><td class="label">Fonction</td><td class="value">${approval.function || candidate.position}</td></tr>
        <tr><td class="label">Emploi de référence</td><td class="value">${approval.reference_job || '--'}</td></tr>
        <tr><td class="label">Type de rémunération</td><td class="value">${approval.pay_type}</td></tr>
        <tr><td class="label">Grade</td><td class="value">${approval.grade || '--'}</td></tr>
      </table>
    </div>

    <!-- SECTION 3 -->
    <div class="section">
      <div class="section-header">3. Situation salariale (MAD)</div>
      <table>
        <tr><td class="label">Salaire de base</td><td class="value">${f(approval.base_salary)}</td></tr>
        <tr><td class="label">Prime d'ancienneté</td><td class="value">${f(approval.seniority_bonus)}</td></tr>
        <tr><td class="label">Indem. Représentation</td><td class="value">${f(approval.indem_repres)}</td></tr>
        <tr><td class="label">Indem. Panier</td><td class="value">${f(approval.indem_panier)}</td></tr>
        <tr><td class="label">Indem. GSM</td><td class="value">${f(approval.indem_gsm)}</td></tr>
        <tr><td class="label">Indem. Transport</td><td class="value">${f(approval.indem_transport)}</td></tr>
        <tr><td class="label">Indem. Caisse Recettes</td><td class="value">${f(approval.indem_caisse_r)}</td></tr>
        <tr><td class="label">Indem. Caisse Dépenses</td><td class="value">${f(approval.indem_caisse_d)}</td></tr>
        <tr><td class="label">Prime Loyer</td><td class="value">${f(approval.prime_loyer)}</td></tr>
        <tr><td class="label">Prime d'encadrement</td><td class="value">${f(approval.prime_encadr)}</td></tr>
        <tr><td class="label">Indem. Spéciale</td><td class="value">${f(approval.indem_speciale)}</td></tr>
        <tr><td class="label">Prime Spéciale</td><td class="value">${f(approval.prime_speciale)}</td></tr>
        <tr class="bold-row"><td class="label">Salaire brut mensuel</td><td class="value">${f(approval.gross_monthly)}</td></tr>
        <tr class="bold-row"><td class="label">Salaire net mensuel</td><td class="value">${f(approval.net_monthly)}</td></tr>
        <tr class="bold-row"><td class="label">Variation mensuelle nette</td><td class="value">${f(approval.net_variation)}</td></tr>
      </table>
    </div>

    <!-- SECTION 4 -->
    <div class="section">
      <div class="section-header">4. Avantages</div>
      <table>
        <tr><td class="label">Primes Aïd</td><td class="value">${f(approval.prime_eid)}</td></tr>
        <tr><td class="label">Prime Scolarité</td><td class="value">${f(approval.prime_scolarite)}</td></tr>
        <tr><td class="label">Transport Personnel</td><td class="value">${approval.is_transport_pers ? 'Oui' : 'Non'}</td></tr>
        <tr><td class="label">Indemnités Kilométriques Mensuelles</td><td class="value">${f(approval.indem_km)}</td></tr>
        <tr><td class="label">Véhicule Fonction (Valorisation Mensuelle)</td><td class="value">${approval.is_vehicule ? 'Oui' : 'Non'}</td></tr>
        <tr><td class="label">Carte de carburant (Dotation Mensuelle)</td><td class="value">${f(approval.fuel_card)}</td></tr>
        <tr><td class="label">Taux CIMR</td><td class="value">${approval.cimr_rate} %</td></tr>
      </table>
    </div>

    <!-- SECTION 5 -->
    <div class="section">
      <div class="section-header">5. Positionnement Salariale</div>
      <table>
        <tr><td class="label">Salaire Annuel Garanti (SAG)</td><td class="value">${f(approval.sag)}</td></tr>
        <tr><td class="label">% Comparatif Grille Salariale (SAG)</td><td class="value">${(approval.grid_comp_sag||0).toFixed(2)} %</td></tr>
        <tr><td class="label">Variable Annuel Réel (Total 12 M)</td><td class="value">${f(approval.annual_var_real)}</td></tr>
        <tr><td class="label">Salaire Annuel Total (SAT)</td><td class="value">${f(approval.sat)}</td></tr>
        <tr><td class="label">% Comparatif Grille Salariale (SAT)</td><td class="value">${(approval.grid_comp_sat||0).toFixed(2)} %</td></tr>
      </table>
    </div>

    <!-- SECTION 6 COMMENTS -->
    <div class="section">
      <div class="section-header">6. Commentaires</div>
      <div class="comments-box">${safeComments}</div>
    </div>

    <!-- SECTION 7 SIGNATURES — pushed to bottom -->
    <div class="signatures-section">
      <div class="section-header">7. Approbations &amp; Signatures</div>
      <div class="sig-grid">
        <div class="sig-col">
          <div class="sig-title">Directeur Hiérarchique</div>
          <div class="sig-placeholder">Signature</div>
          <div class="sig-meta">Nom: <br>Date:</div>
        </div>
        <div class="sig-col">
          <div class="sig-title">Directeur Fonctionnel</div>
          <div class="sig-placeholder">Signature</div>
          <div class="sig-meta">Nom: <br>Date:</div>
        </div>
        <div class="sig-col">
          <div class="sig-title">Directeur RH</div>
          <div class="sig-placeholder">Signature</div>
          <div class="sig-meta">Nom: <br>Date:</div>
        </div>
        <div class="sig-col">
          <div class="sig-title">Directeur Général</div>
          <div class="sig-placeholder">Signature</div>
          <div class="sig-meta">Nom: <br>Date:</div>
        </div>
      </div>
      <div class="footer">Document généré par TalentFlow Enterprise · ${today}</div>
    </div>

  </div>
</body>
</html>
    `;
  }

  async generateHRPDF(candidate, approval) {
    const puppeteer = require('puppeteer');
    const path = require('path');
    const fs = require('fs');
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const html = this.generateAutoNejmaTemplate(candidate, approval);
    const filename = `approval_${candidate.id}_${Date.now()}.pdf`;
    const storageDir = path.join(__dirname, '../../storage/docs');
    const filePath = path.join(storageDir, filename);

    if (!fs.existsSync(storageDir)) {
      fs.mkdirSync(storageDir, { recursive: true });
    }

    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.pdf({
      path: filePath,
      format: 'A4',
      printBackground: true,
      margin: { top: '8mm', bottom: '8mm', left: '8mm', right: '8mm' },
      scale: 0.97
    });
    await browser.close();

    // Create DB Record
    const doc = await prisma.document.create({
      data: {
        candidateId: candidate.id,
        approvalId: approval.id,
        type: 'HR_APPROVAL',
        html_content: html,
        file_path: filename
      }
    });

    return doc;
  }

  generateInterviewReport(candidate, evalData) {
    // ...
    return `<div>Report</div>`;
  }
}

module.exports = new DocumentService();
