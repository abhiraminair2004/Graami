"""
PDF generation service using ReportLab.
Generates scheme checklists and pre-filled application summaries.
"""

import io
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


GOVT_BLUE = colors.HexColor("#003580")
GOVT_ORANGE = colors.HexColor("#FF6600")
LIGHT_BLUE = colors.HexColor("#E8F0FE")
LIGHT_GRAY = colors.HexColor("#F5F5F5")


def generate_scheme_checklist(user_name: str, schemes: list, language: str = "en") -> bytes:
    """
    Generate a printable checklist PDF for matched schemes.
    Returns PDF as bytes.
    """
    buffer = io.BytesIO()
    
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20*mm,
        leftMargin=20*mm,
        topMargin=20*mm,
        bottomMargin=20*mm
    )
    
    styles = getSampleStyleSheet()
    story = []
    
    # Custom styles
    title_style = ParagraphStyle(
        'GovTitle',
        parent=styles['Title'],
        fontSize=18,
        textColor=GOVT_BLUE,
        spaceAfter=4,
        alignment=TA_CENTER,
    )
    
    subtitle_style = ParagraphStyle(
        'GovSubtitle',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor("#555555"),
        spaceAfter=2,
        alignment=TA_CENTER,
    )
    
    heading_style = ParagraphStyle(
        'SchemeHeading',
        parent=styles['Heading2'],
        fontSize=13,
        textColor=GOVT_BLUE,
        spaceBefore=12,
        spaceAfter=4,
    )
    
    body_style = ParagraphStyle(
        'GovBody',
        parent=styles['Normal'],
        fontSize=10,
        leading=16,
    )
    
    bold_style = ParagraphStyle(
        'GovBold',
        parent=styles['Normal'],
        fontSize=10,
        fontName='Helvetica-Bold',
    )
    
    # Header
    story.append(Paragraph("🇮🇳 Government of India", subtitle_style))
    story.append(Paragraph("GRAAMI — Scheme Eligibility Report", title_style))
    story.append(Paragraph("Apka Haq, Apki Taakat | आपका हक, आपकी ताकत", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=GOVT_ORANGE, spaceAfter=12))
    
    # User info
    user_table = Table([
        ["Beneficiary Name:", user_name or "Guest User"],
        ["Date Generated:", datetime.now().strftime("%d %B %Y")],
        ["Schemes Found:", str(len(schemes))],
        ["Status:", "Eligibility Check Completed"],
    ], colWidths=[60*mm, 110*mm])
    
    user_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), LIGHT_BLUE),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('PADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [LIGHT_BLUE, colors.white]),
    ]))
    story.append(user_table)
    story.append(Spacer(1, 10*mm))
    
    # Important note
    story.append(Paragraph(
        "<b>IMPORTANT:</b> This checklist shows schemes you may be eligible for. "
        "Please bring ALL documents listed below when visiting the government office. "
        "Eligibility is subject to official verification.",
        body_style
    ))
    story.append(Spacer(1, 5*mm))
    
    # Each scheme
    for i, scheme in enumerate(schemes):
        story.append(HRFlowable(width="100%", thickness=1, color=LIGHT_BLUE, spaceBefore=6, spaceAfter=6))
        
        # Scheme header table
        scheme_header = Table([
            [f"Scheme {i+1}", scheme.get('name', 'Unknown Scheme')],
            ["Benefit", scheme.get('benefit_amount', 'See scheme details')],
            ["Ministry", scheme.get('ministry', 'Government of India')],
            ["Category", scheme.get('category', '').replace('_', ' ').title()],
        ], colWidths=[40*mm, 130*mm])
        
        scheme_header.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), GOVT_BLUE),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.white),
            ('BACKGROUND', (1, 0), (1, 0), colors.HexColor("#003580")),
            ('TEXTCOLOR', (1, 0), (1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.white),
        ]))
        story.append(scheme_header)
        story.append(Spacer(1, 3*mm))
        
        # Documents required
        docs = scheme.get('required_documents', [])
        if docs:
            story.append(Paragraph("<b>Documents Required:</b>", bold_style))
            doc_data = [["☐", doc, "Status"] for doc in docs]
            doc_table = Table(doc_data, colWidths=[8*mm, 120*mm, 42*mm])
            doc_table.setStyle(TableStyle([
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('PADDING', (0, 0), (-1, -1), 4),
                ('GRID', (0, 0), (-1, -1), 0.3, colors.HexColor("#DDDDDD")),
                ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, LIGHT_GRAY]),
                ('BACKGROUND', (2, 0), (2, -1), LIGHT_BLUE),
            ]))
            story.append(doc_table)
            story.append(Spacer(1, 3*mm))
        
        # Application process
        app_process = scheme.get('application_process', '')
        if app_process:
            story.append(Paragraph(f"<b>How to Apply:</b> {app_process}", body_style))
        
        # Deadline
        deadline = scheme.get('deadline', '')
        if deadline:
            story.append(Paragraph(f"<b>Deadline:</b> {deadline}", body_style))
        
        # Website
        website = scheme.get('website', '')
        if website:
            story.append(Paragraph(f"<b>Website:</b> {website}", body_style))
        
        story.append(Spacer(1, 2*mm))
    
    # Footer
    story.append(HRFlowable(width="100%", thickness=2, color=GOVT_ORANGE, spaceBefore=10))
    story.append(Paragraph(
        "Graami — AI-Powered Government Scheme Navigator | Helpline: 1800-XXX-XXXX | "
        "For assistance, visit your nearest Common Service Centre (CSC)",
        ParagraphStyle('Footer', parent=styles['Normal'], fontSize=8, alignment=TA_CENTER, textColor=colors.gray)
    ))
    
    doc.build(story)
    buffer.seek(0)
    return buffer.read()
