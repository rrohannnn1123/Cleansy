from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from copy import deepcopy
from pathlib import Path
from zipfile import ZipFile
import hashlib, json, re

root=Path(r'C:\Cleansy'); work=root/'.report_work'; work.mkdir(exist_ok=True)
template=Path(r'C:\Users\Rohan\Downloads\CC Mini Project Report Format.docx')
output=root/'Cleansy Mini Project Report.docx'
data=json.loads((work/'report_data.json').read_text(encoding='utf-8'))
sha=hashlib.sha256(template.read_bytes()).hexdigest()
with ZipFile(template) as z: baseline={n:hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist()}
contract=f"""# Template execution contract

- Reference: {template}; SHA-256 {sha}; 13 pages in Microsoft Word; one section.
- Page: A4 portrait, 8.27 × 11.69 in; margins L 1.18, R 0.79, T 0.59, B 0.87 in.
- Font: Times New Roman. Cover title 22 pt; chapter titles centered. Added body text uses 12 pt, justified, 1.15 spacing; subheadings use black bold 13 pt.
- Existing cover/certificate images, footer, academic-year text, and school/university details are retained.
- Flow: cover; certificate; declaration; abstract; index; figure/table lists; Chapters 1–5; references.
- Editable identity fields remain [Student Name], [Roll Number], and [Submission Date].
- Current source and README are the content authority. Older requirements describe a Streamlit prototype and conflict with the present Next.js/TypeScript implementation. The report follows current code and does not claim unmeasured testing or deployment.
- Output starts from a copy of the reference. Existing page furniture and media are preserve-only; report text and new diagrams are intended edits. LibreOffice rendering is unavailable; Microsoft Word is used for final visual review.

## Baseline package inventory

| Part | SHA-256 |
|---|---|
"""
(work/'artifact.md').write_text(contract+''.join(f'| {n} | {h} |\n' for n,h in baseline.items()),encoding='utf-8')

doc=Document(str(template))
def find(text):
    for p in doc.paragraphs:
        if p.text.strip()==text.strip(): return p
    prefix=text.strip()[:32]
    matches=[p for p in doc.paragraphs if p.text.strip().startswith(prefix)]
    if len(matches)==1: return matches[0]
    raise ValueError('Missing template paragraph: '+text)
def settext(p,text):
    rpr=deepcopy(p.runs[0]._r.rPr) if p.runs and p.runs[0]._r.rPr is not None else None
    for c in list(p._p):
        if c.tag!=qn('w:pPr'): p._p.remove(c)
    r=p.add_run(text)
    if rpr is not None: r._r.insert(0,rpr)
    return p
def font(run,size=12,bold=None,italic=None):
    run.font.name='Times New Roman'; rp=run._element.get_or_add_rPr()
    rp.rFonts.set(qn('w:ascii'),'Times New Roman'); rp.rFonts.set(qn('w:hAnsi'),'Times New Roman')
    run.font.size=Pt(size); run.font.color.rgb=RGBColor(0,0,0)
    if bold is not None: run.bold=bold
    if italic is not None: run.italic=italic
def body(p):
    p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY; p.paragraph_format.space_after=Pt(6)
    p.paragraph_format.line_spacing=1.15; p.paragraph_format.widow_control=True
    for r in p.runs: font(r,12)
def heading(p):
    p.style=doc.styles['Heading 2']; p.alignment=WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before=Pt(10); p.paragraph_format.space_after=Pt(4)
    p.paragraph_format.keep_with_next=True
    for r in p.runs: font(r,13,True)
def before(target,text,kind='p'):
    if kind=='b': text='• '+text
    p=target.insert_paragraph_before(text,style='Normal')
    if kind=='h': heading(p)
    elif kind=='cap':
        p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(3); p.paragraph_format.space_after=Pt(9)
        for r in p.runs: font(r,10,False,True)
    elif kind=='b':
        p.paragraph_format.left_indent=Inches(.25); p.paragraph_format.first_line_indent=Inches(-.15)
        p.paragraph_format.space_after=Pt(3); p.paragraph_format.line_spacing=1.08
        for r in p.runs: font(r,11)
    elif kind=='ref':
        p.paragraph_format.left_indent=Inches(.3); p.paragraph_format.first_line_indent=Inches(-.3)
        p.paragraph_format.space_after=Pt(7); p.paragraph_format.line_spacing=1.08
        for r in p.runs: font(r,10.5)
    else: body(p)
    return p
def shade(cell,color):
    tc=cell._tc.get_or_add_tcPr(); s=tc.find(qn('w:shd'))
    if s is None: s=OxmlElement('w:shd'); tc.append(s)
    s.set(qn('w:fill'),color)
def fmt_table(t,widths=None,size=9.2,header=True):
    t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
    for ri,row in enumerate(t.rows):
        trpr=row._tr.get_or_add_trPr(); trpr.append(OxmlElement('w:cantSplit'))
        if ri==0 and header:
            th=OxmlElement('w:tblHeader'); th.set(qn('w:val'),'true'); trpr.append(th)
        for j,c in enumerate(row.cells):
            if widths and j<len(widths): c.width=Inches(widths[j])
            c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if ri==0 and header: shade(c,'D9E8F2')
            for p in c.paragraphs:
                p.paragraph_format.space_before=Pt(0); p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1
                p.alignment=WD_ALIGN_PARAGRAPH.CENTER if ri==0 and header else WD_ALIGN_PARAGRAPH.LEFT
                for r in p.runs: font(r,size,ri==0 and header)
def add_table(target,headers,rows,widths=None,size=9.2,header=True):
    t=doc.add_table(rows=1,cols=len(headers))
    for i,x in enumerate(headers): t.rows[0].cells[i].text=str(x)
    for row in rows:
        cells=t.add_row().cells
        for i,x in enumerate(row): cells[i].text=str(x)
    fmt_table(t,widths,size,header); target._p.addprevious(t._tbl); return t
def fill_table(t,headers,rows,widths=None):
    while len(t.rows)<len(rows)+1: t.add_row()
    while len(t.rows)>len(rows)+1: t._tbl.remove(t.rows[-1]._tr)
    for j,x in enumerate(headers): t.rows[0].cells[j].text=str(x)
    for i,row in enumerate(rows,1):
        for j,x in enumerate(row): t.rows[i].cells[j].text=str(x)
    fmt_table(t,widths)
def add_figure(target,which,num,title):
    if which=='architecture':
        cells=['Browser → upload\\nprofile • rules','App → Next.js\\nUI and routes','Parse + profile\\nCSV • Excel • quality','Clean → selected\\nrules and summary','Result → preview\\nCSV or JSON']
        widths=[1.25,1.25,1.32,1.22,1.18]
    else:
        cells=['1 Validate → parse','2 Profile → quality checks','3 Clean → selected rules','4 Review → summary/export']
        widths=[1.55,1.55,1.55,1.55]
    t=doc.add_table(rows=1,cols=len(cells))
    for i,txt in enumerate(cells):
        c=t.rows[0].cells[i]; c.text=txt; c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        if txt!='→': shade(c,'DCEBF5' if i!=6 else 'DDF1E8')
    fmt_table(t,widths,8.8,False)
    target._p.addprevious(t._tbl)
    if which=='architecture':
        before(target,'Optional Supabase helpers: storage and job metadata when configured. They are not called by the core upload-clean-download routes.','cap')
    before(target,f'Figure {num} {title}','cap')

# Front matter: retain the academic template and do not infer identity details.
settext(find('(Mini Project Title)'),'Cleansy: Cloud-Based Dataset Cleaning Pipeline')
student_line=next(p for p in doc.paragraphs if p.text.strip().startswith('(Name of the Student)'))
settext(student_line,'[Student Name] – Roll No. [Roll Number]')
settext(find('(Prof. Nagnath Dolare)'),'Prof. Nagnath Dolare')
dp=find('                                            2026 -2027'); settext(dp,'2026–2027'); dp.alignment=WD_ALIGN_PARAGRAPH.CENTER
cert=find('This is to certify that the mini-project entitled �Title of project� is a bonafide work of �Name of students� (Roll No.:) submitted to the Savitribai Phule Pune University in partial fulfillment of the requirement for the Mini-Project of Elective 1 (Cloud Computing) Laboratory for Third Year of the Bachelor of Engineering in Artificial Intelligence and Data Science Engineering of Keystone School of Engineering, Pune.')
settext(cert,'This is to certify that the mini-project entitled “Cleansy: Cloud-Based Dataset Cleaning Pipeline” is a bonafide work of [Student Name(s)] (Roll No(s). [Roll Number(s)]) submitted to Savitribai Phule Pune University in partial fulfillment of the requirements for the Mini-Project of Elective 1 (Cloud Computing) Laboratory for Third Year of the Bachelor of Engineering in Artificial Intelligence and Data Science Engineering at Keystone School of Engineering, Pune.')
decl=find('We declare that this written submission represents our ideas in our own words and where others ideas or words have been included, we have adequately cited and referenced the sources. We also declare that we have adhered to all principles of academic honesty and integrity and have not misrepresented, fabricated, or falsified any idea, data, fact, or source in our submission. We understand that any violation of the above will be cause for disciplinary action by the Institute and can also evoke penal action from the sources that have not been properly cited or from whom proper permission has not been taken when needed.')
settext(decl,'The undersigned student(s) declare that this report presents the project work in their own words. Ideas, methods, and findings drawn from other sources have been cited in the text and listed in the References. The student(s) affirm that no data, result, or source has been knowingly fabricated or misrepresented. Names, roll numbers, and signatures below must be completed by the submitting student(s).')
settext(find('(Name of student 1 and Roll No.)'),'[Student Name(s) and Roll Number(s)]')
settext(find('Date:'),'Date: [Submission Date]')
settext(find('The 500 word abstract shall highlight the important features of the project report.'),data['abstract'])
try:
    p=find('Write your abstract here : description of work.'); p._element.getparent().remove(p._element)
except ValueError: pass
unders=[p for p in doc.paragraphs if p.text.strip()=='Chapter _']
settext(unders[0],'Chapter 4'); settext(unders[1],'Chapter 5')
settext(find('It shall justify and highlight the problem posed, define the topic, and explain the aim and scope of the work presented in the report. It may also highlight the significant contributions of the investigation'),
 'Tabular data is reused across reporting, analytics, and machine-learning tasks, but files collected from different sources vary in structure and completeness. CSV and spreadsheet files may contain blanks, repeated rows, or spaces that split values that should match. Cleansy provides a small web workflow for finding these conditions and applying explicit transformations before a dataset is downloaded.')
settext(find('Present a critical appraisal of the previous work published in the literature pertaining to the topic of the investigation.'),
 'Research on data cleaning spans quality assessment, error detection, transformation, missing-data analysis, and interactive correction. The studies below inform a conservative prototype: identify issues, make transformations reviewable, and avoid treating simple replacement rules as universal repairs.')
settext(find('Experimental setups, procedures adopted, techniques developed, methodologies developed and adopted.'),
 'Cleansy is organized as a Next.js web application with a staged React interface and three server route handlers. The upload route validates and profiles a file; the clean route applies selected settings; the download route serializes the result as CSV or JSON.')
for old in [
 'While important derivations/formulae should normally be presented in the text of these chapters, extensive and long treatments, copious details and tedious information, detailed results in tabular and graphical forms may be presented in Appendices. Representative data in tables and figures may, however, be included in appropriate chapters.',
 'Figures and tables should be presented immediately following their first mention in the text. Short tables and figures (say, less than half the writing area of the page) should be presented within the text, while large tables and figures may be presented on separate pages.',
 'Equations should form separate lines with appropriate paragraph separation above and below the equation line, with equation numbers flushed to the right.'
]:
    try:
        p=find(old); p._element.getparent().remove(p._element)
    except ValueError: pass
settext(find('Results shall include a thorough evaluation of the investigation carried out and bring out the contributions from the study. The discussion shall logically lead to inferences and conclusions as well as scope for possible further future work.'),
 'The current source implements the workflow and operations described in Chapter 3. This chapter reports code-visible capabilities and defines an evaluation plan. It does not claim that the application was benchmarked, deployed, or tested with users during preparation of this report.')
settext(find('Conclusions derived from the logical analysis presented in the Results and Discussions Chapter shall be presented and clearly enumerated, each point stated separately.'),
 'Cleansy implements a web workflow for file upload, basic quality profiling, user-selected cleaning rules, and downloadable output. It demonstrates how simple, deterministic data-cleaning actions can be made visible while keeping the uploaded source separate from the cleaned result.')

# Update the template's index and figure/table inventories; pagination is reconciled in Word.
fill_table(doc.tables[0],['Section','Chapter','Title','Page No.'],[
 ['1','1','Introduction','TBD'],['1.1','1','Background','TBD'],['1.2','1','Problem Statement','TBD'],['1.3','1','Aim and Objectives','TBD'],['1.4','1','Scope and Limitations','TBD'],
 ['2','2','Literature Review','TBD'],['2.1','2','Data Quality and Fitness for Use','TBD'],['2.2','2','Data Cleaning and Integration','TBD'],['2.3','2','Interactive Cleaning Systems','TBD'],['2.4','2','Missing Values and Imputation','TBD'],['2.5','2','Parsing and Application Frameworks','TBD'],['2.6','2','Research Gap','TBD'],
 ['3','3','System Design, Methodology and Algorithms','TBD'],['3.1','3','Proposed System','TBD'],['3.2','3','Technology Stack','TBD'],['3.3','3','Cleaning Methodology','TBD'],['3.4','3','Algorithm','TBD'],
 ['4','4','Results and Discussion','TBD'],['4.1','4','Results from Source Inspection','TBD'],['4.2','4','Functional Evaluation Plan','TBD'],
 ['5','5','Conclusion and Future Scope','TBD'],['5.1','5','Conclusion','TBD'],['5.2','5','Future Scope','TBD'],['','','References','TBD']], [.72,.8,4,.7])
fill_table(doc.tables[1],['Fig. No.','Title','Page No.'],[['3.1','Cleansy system architecture','TBD'],['3.2','Cleaning pipeline','TBD']],[.9,4.5,.8])
fill_table(doc.tables[2],['Table No.','Title','Page No.'],[
 ['3.1','Technology stack','TBD'],['3.2','Major implementation modules','TBD'],
 ['4.1','Capabilities evidenced by source inspection','TBD'],['4.2','Functional evaluation plan','TBD']],[1,4.4,.8])

# Match the source page order and remove only blank report placeholders.
for text in ['Declaration','ABSTRACT','Index','List of Figures','List of Tables','Chapter 1','Chapter 2','Chapter 3','References']:
    find(text).paragraph_format.page_break_before=True
dept=[p for p in doc.paragraphs if p.text.strip()=='Department of Artificial Intelligence and Data Science Engineering']
dept[1].paragraph_format.page_break_before=True
after=False
after_cert=False
after_date=False
for p in list(doc.paragraphs):
    if p.text.strip().startswith('Project Guide'): after_cert=True
    if after_cert and p.text.strip()=='Declaration': after_cert=False
    elif after_cert and not p.text.strip(): p._element.getparent().remove(p._element)
    if p.text.strip().startswith('Date:'): after_date=True; continue
    if after_date and p.text.strip()=='ABSTRACT': after_date=False
    elif after_date and not p.text.strip(): p._element.getparent().remove(p._element)
    if p.text.strip()=='ABSTRACT': after=True
    if after and not p.text.strip(): p._element.getparent().remove(p._element)

# Ordered chapter content goes into the existing chapter slots.
anchors={'chapter1':find('Chapter 2'),'chapter2':find('Chapter 3'),'chapter3':find('Chapter 4'),
         'chapter4':find('Chapter 5'),'chapter5':find('References')}
ref_marker=doc.add_paragraph()
anchors['references']=ref_marker
def block(target,b):
    k=b[0]
    if k in ('p','h','b'): before(target,b[1],k)
    elif k=='fig': add_figure(target,b[3],b[1],b[2])
    elif k=='table':
        if b[1]=='stack':
            add_table(target,['Layer','Technology','Project role'],[
             ['Interface','Next.js 15, React 19, TypeScript','Routing, staged interface, typed data structures'],
             ['Styling','Tailwind CSS','Responsive utility-based presentation'],
             ['CSV parsing','Papa Parse','CSV input parsing and error reporting'],
             ['Excel parsing','SheetJS (xlsx)','Read XLS/XLSX data from uploaded bytes'],
             ['Server functions','Next.js route handlers','Upload, clean, and download requests'],
             ['Optional service','Supabase','Storage and job helpers; not required by core flow'],
             ['Route setup','Node.js metadata','Runtime and duration settings in source']],[1.1,1.7,3.4])
        elif b[1]=='modules':
            add_table(target,['Module','Responsibility in the current source'],[
             ['app/page.tsx','Maintains the staged workflow and calls upload and clean routes.'],
             ['FileUploader.tsx','Provides file selection and drag-and-drop interactions.'],
             ['DataPreview.tsx','Shows dimensions, column profile, samples, and quality counts.'],
             ['QualityReport.tsx','Displays detected issues, severity, and suggestions.'],
             ['CleaningControls.tsx','Collects missing-value and transformation settings.'],
             ['lib/parser.ts','Parses CSV/Excel and infers simple column types.'],
             ['lib/quality.ts','Counts missing cells and duplicates and reports whitespace/type patterns.'],
             ['lib/cleaner.ts','Applies transformations, computes statistics, and generates CSV.'],
             ['app/api/{upload,clean,download}','Implements the three server request/response steps.']],[2.0,4.2],9)
        elif b[1]=='capabilities':
            add_table(target,['Area','Capability visible in source','Evidence and qualification'],[
             ['Input','CSV, XLSX, XLS; declared 200 MB check','Parser branches and size check; deployment capacity unmeasured.'],
             ['Profile','Dimensions, types, samples, missing cells, duplicates','Calculated on upload; type inference is heuristic.'],
             ['Cleaning','Trim, rename headers, remove exact duplicates, handle missing values','Implemented in cleaner; depends on submitted configuration.'],
             ['Summary','Rows changed/removed, cells filled, columns renamed, duration','Counters returned; no runtime values reported here.'],
             ['Export','CSV or JSON','Download route serializes the cleaned dataset.'],
             ['Persistence','Optional Supabase helpers','Core routes do not call them; persistence not demonstrated.']],[1,2.25,2.95],8.8)
        elif b[1]=='evaluation':
            add_table(target,['Test case','Expected observation','Status in this report'],[
             ['Valid CSV/XLSX/XLS','Preview and column profile appear.','Not run; planned case.'],
             ['Empty/malformed input','Helpful error; no unhandled crash.','Not run; planned case.'],
             ['Trim/standardize','Only selected whitespace/header changes.','Not run; planned case.'],
             ['Exact duplicates','One copy remains; count matches expected.','Not run; planned case.'],
             ['Missing-value choices','Output matches keep/drop/fill setting.','Not run; planned case.'],
             ['CSV/JSON download','Saved file reopens and matches preview.','Not run; planned case.'],
             ['Large-file behavior','Record memory, request limit, duration, rejection.','Not run; planned case.']],[1.3,3.25,1.65],8.6)
        before(target,b[2],'cap')
    else: raise ValueError('Unknown content block '+str(b))
for name,target in anchors.items():
    if name=='references': continue
    for item in data.get(name,[]): block(target,item)
for ref in data['references']: before(anchors['references'],ref,'ref')
ref_marker._element.getparent().remove(ref_marker._element)

# Chapter labels, source page furniture, metadata.
for p in doc.paragraphs:
    text=p.text.strip()
    if text in ['Chapter 1','Chapter 2','Chapter 3','Chapter 4','Chapter 5','ABSTRACT','Index','List of Figures','List of Tables','References','Declaration']:
        p.paragraph_format.page_break_before=True; p.paragraph_format.keep_with_next=True
        p.alignment=WD_ALIGN_PARAGRAPH.CENTER
        for r in p.runs: font(r,14,True)
    elif text in ['Introduction','Literature Review','System Design, Methodology and Algorithms','Results and Discussion','Conclusion and Future Scope']:
        p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.keep_with_next=True
        for r in p.runs: font(r,15,True)
doc.core_properties.title='Cleansy: Cloud-Based Dataset Cleaning Pipeline'
doc.core_properties.subject='Mini Project Report for Elective 1 Cloud Computing Laboratory'
doc.core_properties.author='[Student Name]'
doc.save(str(output))

# Restore every package part outside the content and document properties from the
# retained source. This keeps the template's untouched layout and relationships.
patched=work/'package-preserved.docx'
with ZipFile(template) as src, ZipFile(output) as edited, ZipFile(patched,'w') as out:
    for name in src.namelist():
        payload=edited.read(name) if name in ('word/document.xml','docProps/core.xml') else src.read(name)
        out.writestr(name,payload)
    for name in edited.namelist():
        if name not in src.namelist(): out.writestr(name,edited.read(name))
patched.replace(output)

# Structural and template-preservation evidence.
final=Document(str(output)); text=' '.join([p.text for p in final.paragraphs]+[c.text for t in final.tables for row in t.rows for c in row.cells])
with ZipFile(output) as z: parts={n:hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist()}
evidence={'output':str(output),'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),'paragraphs':len(final.paragraphs),
 'tables':len(final.tables),'images':len(final.inline_shapes),'approx_word_count':len(text.split()),
 'changed_reference_parts':[n for n,h in baseline.items() if parts.get(n)!=h],
 'new_parts':[n for n in parts if n not in baseline],
 'reference_hash_after':hashlib.sha256(template.read_bytes()).hexdigest()}
(work/'build-evidence.json').write_text(json.dumps(evidence,indent=2),encoding='utf-8')
print(json.dumps(evidence,indent=2))
