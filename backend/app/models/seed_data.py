"""
Seed data — government schemes, success stories, and offices.
Run once to populate the database.
"""

SCHEMES = [
    {
        "id": "pm-kisan",
        "name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "name_hindi": "प्रधानमंत्री किसान सम्मान निधि",
        "ministry": "Ministry of Agriculture",
        "category": "agriculture",
        "benefit_amount": "₹6,000/year (3 installments of ₹2,000)",
        "benefit_type": "cash_transfer",
        "description": "Direct income support of ₹6,000 per year to small and marginal farmers.",
        "eligibility_criteria": [
            "Small and marginal farmer family",
            "Landholding up to 2 hectares",
            "Valid Aadhaar card",
            "Bank account linked with Aadhaar"
        ],
        "required_documents": ["Aadhaar Card", "Land Records (Khasra/Khatauni)", "Bank Passbook", "Mobile Number"],
        "application_process": "Apply online at pmkisan.gov.in or through Common Service Centre (CSC)",
        "deadline": "Ongoing — apply anytime",
        "website": "https://pmkisan.gov.in",
        "states": [],
        "tags": ["farmer", "agriculture", "cash", "income support"]
    },
    {
        "id": "widow-pension",
        "name": "National Family Benefit Scheme (NFBS) + Widow Pension",
        "name_hindi": "राष्ट्रीय परिवार लाभ योजना",
        "ministry": "Ministry of Rural Development",
        "category": "social_welfare",
        "benefit_amount": "₹20,000 one-time + ₹300-500/month pension (varies by state)",
        "benefit_type": "cash_transfer",
        "description": "Lump sum assistance to BPL households on death of primary breadwinner, plus monthly widow pension.",
        "eligibility_criteria": [
            "Widow or family who lost primary earner",
            "BPL (Below Poverty Line) household",
            "Age 18-60 years",
            "Death occurred within 1 year"
        ],
        "required_documents": ["Aadhaar Card", "Death Certificate of spouse", "BPL Card / Ration Card", "Bank Passbook", "Age proof"],
        "application_process": "Apply at Block Development Office or Gram Panchayat",
        "deadline": "Within 1 year of death",
        "website": "https://nsap.nic.in",
        "states": [],
        "tags": ["widow", "pension", "death benefit", "BPL", "social welfare"]
    },
    {
        "id": "pm-awas-gramin",
        "name": "PM Awas Yojana - Gramin (PMAY-G)",
        "name_hindi": "प्रधानमंत्री आवास योजना ग्रामीण",
        "ministry": "Ministry of Rural Development",
        "category": "housing",
        "benefit_amount": "₹1.20 lakh (plains) / ₹1.30 lakh (hilly areas)",
        "benefit_type": "grant",
        "description": "Financial assistance to rural households to construct pucca houses.",
        "eligibility_criteria": [
            "Houseless or living in kutcha/dilapidated house",
            "Not a beneficiary of previous housing schemes",
            "BPL household or SC/ST/OBC",
            "Rural area resident"
        ],
        "required_documents": ["Aadhaar Card", "BPL Certificate", "Land ownership proof", "Bank Passbook", "Caste Certificate (SC/ST)", "Job Card (MGNREGA)"],
        "application_process": "Apply through Gram Sabha. Local Panchayat prepares beneficiary list.",
        "deadline": "As per local Gram Sabha meeting",
        "website": "https://pmayg.nic.in",
        "states": [],
        "tags": ["housing", "house", "rural", "BPL", "SC/ST"]
    },
    {
        "id": "pm-awas-urban",
        "name": "PM Awas Yojana - Urban (PMAY-U)",
        "name_hindi": "प्रधानमंत्री आवास योजना शहरी",
        "ministry": "Ministry of Housing and Urban Affairs",
        "category": "housing",
        "benefit_amount": "Subsidy up to ₹2.67 lakh on home loan",
        "benefit_type": "subsidy",
        "description": "Credit linked subsidy for urban poor to buy or construct houses.",
        "eligibility_criteria": [
            "Urban area resident",
            "Annual income up to ₹18 lakh",
            "No pucca house in India",
            "First-time homebuyer"
        ],
        "required_documents": ["Aadhaar Card", "Income Certificate", "Property documents", "Bank account", "Affidavit of no pucca house"],
        "application_process": "Apply online at pmaymis.gov.in or through banks/housing finance companies",
        "deadline": "Scheme extended — check latest",
        "website": "https://pmaymis.gov.in",
        "states": [],
        "tags": ["housing", "urban", "home loan", "subsidy"]
    },
    {
        "id": "nsp-scholarship",
        "name": "National Scholarship Portal (NSP) - Central Schemes",
        "name_hindi": "राष्ट्रीय छात्रवृत्ति पोर्टल",
        "ministry": "Ministry of Education",
        "category": "education",
        "benefit_amount": "₹1,000 - ₹10,000/month depending on course level",
        "benefit_type": "scholarship",
        "description": "Multiple scholarships for SC/ST/OBC/Minority students from Class 1 to PhD level.",
        "eligibility_criteria": [
            "Student enrolled in recognized institution",
            "SC/ST/OBC/Minority community",
            "Family income below ₹2.5 lakh/year",
            "Minimum 50% marks in previous class"
        ],
        "required_documents": ["Aadhaar Card", "Income Certificate", "Caste/Community Certificate", "Previous year marksheet", "Bank Passbook", "Admission proof"],
        "application_process": "Apply online at scholarships.gov.in before deadline (usually Sep-Oct)",
        "deadline": "September-October annually",
        "website": "https://scholarships.gov.in",
        "states": [],
        "tags": ["student", "scholarship", "education", "SC/ST", "OBC", "minority"]
    },
    {
        "id": "ayushman-bharat",
        "name": "Ayushman Bharat - PM Jan Arogya Yojana (PMJAY)",
        "name_hindi": "आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना",
        "ministry": "Ministry of Health",
        "category": "health",
        "benefit_amount": "₹5 lakh/year health insurance per family",
        "benefit_type": "insurance",
        "description": "Health cover of ₹5 lakh per family per year for secondary and tertiary hospitalization.",
        "eligibility_criteria": [
            "Listed in SECC (Socio-Economic Caste Census) 2011 data",
            "BPL family",
            "Occupational categories: construction worker, rag picker, domestic worker, etc."
        ],
        "required_documents": ["Aadhaar Card", "Ration Card", "Mobile Number"],
        "application_process": "Check eligibility at pmjay.gov.in or nearest empanelled hospital",
        "deadline": "Ongoing",
        "website": "https://pmjay.gov.in",
        "states": [],
        "tags": ["health", "insurance", "hospital", "BPL", "treatment"]
    },
    {
        "id": "mgnrega",
        "name": "Mahatma Gandhi NREGA (MGNREGS)",
        "name_hindi": "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी योजना",
        "ministry": "Ministry of Rural Development",
        "category": "employment",
        "benefit_amount": "100 days guaranteed employment, ₹220-350/day wages",
        "benefit_type": "employment",
        "description": "Legal guarantee of 100 days of wage employment per year to rural households.",
        "eligibility_criteria": [
            "Adult member of rural household",
            "Willing to do unskilled manual work",
            "Resident of Gram Panchayat area"
        ],
        "required_documents": ["Aadhaar Card", "Bank/Post Office Account", "Residence proof"],
        "application_process": "Register at Gram Panchayat. Job card issued within 15 days.",
        "deadline": "Ongoing — apply anytime",
        "website": "https://nrega.nic.in",
        "states": [],
        "tags": ["employment", "job", "rural", "wages", "work", "daily wage"]
    },
    {
        "id": "pm-mudra",
        "name": "PM Mudra Yojana (PMMY)",
        "name_hindi": "प्रधानमंत्री मुद्रा योजना",
        "ministry": "Ministry of Finance",
        "category": "business",
        "benefit_amount": "Loan up to ₹10 lakh (Shishu: ₹50K, Kishor: ₹5L, Tarun: ₹10L)",
        "benefit_type": "loan",
        "description": "Collateral-free loans to small businesses and micro-enterprises.",
        "eligibility_criteria": [
            "Non-corporate, non-farm small/micro enterprise",
            "Any Indian citizen",
            "Business plan or existing business"
        ],
        "required_documents": ["Aadhaar Card", "PAN Card", "Bank Statement (6 months)", "Business proof", "Address proof"],
        "application_process": "Apply at any bank, NBFC, or MFI. Online at udyamimitra.in",
        "deadline": "Ongoing",
        "website": "https://mudra.org.in",
        "states": [],
        "tags": ["business", "loan", "entrepreneur", "self-employed", "small business"]
    },
    {
        "id": "pmfby",
        "name": "PM Fasal Bima Yojana (PMFBY)",
        "name_hindi": "प्रधानमंत्री फसल बीमा योजना",
        "ministry": "Ministry of Agriculture",
        "category": "agriculture",
        "benefit_amount": "Full crop loss compensation at market rates",
        "benefit_type": "insurance",
        "description": "Crop insurance scheme providing financial support to farmers suffering crop loss/damage.",
        "eligibility_criteria": [
            "Farmer growing notified crops",
            "Loanee or non-loanee farmer",
            "Land ownership or tenancy proof"
        ],
        "required_documents": ["Aadhaar Card", "Land Records", "Bank Passbook", "Sowing Certificate", "Khasra-Khatauni"],
        "application_process": "Apply before sowing season at bank or Common Service Centre",
        "deadline": "Kharif: July 31, Rabi: December 31 (approximate)",
        "website": "https://pmfby.gov.in",
        "states": [],
        "tags": ["farmer", "crop", "insurance", "agriculture", "kharif", "rabi"]
    },
    {
        "id": "ujjwala",
        "name": "PM Ujjwala Yojana (PMUY)",
        "name_hindi": "प्रधानमंत्री उज्ज्वला योजना",
        "ministry": "Ministry of Petroleum",
        "category": "energy",
        "benefit_amount": "Free LPG connection + ₹1,600 subsidy",
        "benefit_type": "subsidy",
        "description": "Free LPG gas connection to women from BPL households.",
        "eligibility_criteria": [
            "Woman aged 18 or above",
            "BPL household",
            "No existing LPG connection in household",
            "SECC-2011 listed or SC/ST/PMAY-G/AAY/PMJAY beneficiary"
        ],
        "required_documents": ["Aadhaar Card", "BPL Ration Card", "Bank Passbook", "Address proof"],
        "application_process": "Apply at nearest LPG distributor or online at pmuy.gov.in",
        "deadline": "Ongoing",
        "website": "https://pmuy.gov.in",
        "states": [],
        "tags": ["women", "LPG", "gas", "BPL", "cooking", "kitchen"]
    },
    {
        "id": "skill-india",
        "name": "Pradhan Mantri Kaushal Vikas Yojana (PMKVY)",
        "name_hindi": "प्रधानमंत्री कौशल विकास योजना",
        "ministry": "Ministry of Skill Development",
        "category": "skill_development",
        "benefit_amount": "Free skill training + ₹8,000 reward on certification",
        "benefit_type": "training",
        "description": "Free short-term skill training and certification for youth.",
        "eligibility_criteria": [
            "Indian national aged 15-45",
            "Minimum Class 5 pass",
            "Not enrolled in full-time education",
            "Aadhar linked bank account"
        ],
        "required_documents": ["Aadhaar Card", "Educational certificates", "Bank Passbook", "Passport photo"],
        "application_process": "Register at pmkvyofficial.org or nearest PMKVY Training Centre",
        "deadline": "Ongoing — multiple batches",
        "website": "https://pmkvyofficial.org",
        "states": [],
        "tags": ["youth", "skill", "training", "employment", "certification"]
    },
    {
        "id": "jan-dhan",
        "name": "PM Jan Dhan Yojana (PMJDY)",
        "name_hindi": "प्रधानमंत्री जन धन योजना",
        "ministry": "Ministry of Finance",
        "category": "financial_inclusion",
        "benefit_amount": "Zero-balance account + ₹2 lakh accident insurance + ₹30,000 life insurance",
        "benefit_type": "financial_service",
        "description": "Zero-balance savings account with accident and life insurance cover.",
        "eligibility_criteria": [
            "Any Indian citizen",
            "No existing bank account",
            "Age 10 or above"
        ],
        "required_documents": ["Aadhaar Card or any one KYC document", "Passport photo"],
        "application_process": "Visit any bank branch or Business Correspondent",
        "deadline": "Ongoing",
        "website": "https://pmjdy.gov.in",
        "states": [],
        "tags": ["bank account", "financial", "insurance", "savings", "zero balance"]
    },
]

STORIES = [
    {
        "district_code": "MH001",
        "district_name": "Nashik",
        "state": "Maharashtra",
        "scheme_name": "PM-KISAN",
        "benefit_amount": "₹6,000",
        "story_text": "A farmer from Nashik received ₹6,000 under PM-KISAN this year — helped buy seeds for the kharif season.",
        "beneficiary_type": "farmer",
        "month_year": "May 2025",
    },
    {
        "district_code": "MH002",
        "district_name": "Pune",
        "state": "Maharashtra",
        "scheme_name": "Ayushman Bharat",
        "benefit_amount": "₹3.2 lakh",
        "story_text": "A daily wage worker from Pune used Ayushman Bharat for bypass surgery. Zero cost at the hospital.",
        "beneficiary_type": "daily_wage",
        "month_year": "April 2025",
    },
    {
        "district_code": "UP001",
        "district_name": "Lucknow",
        "state": "Uttar Pradesh",
        "scheme_name": "PM Awas Yojana",
        "benefit_amount": "₹1.20 lakh",
        "story_text": "A widow from Lucknow got ₹1.20 lakh under PMAY-G. Her family now lives in a pucca house.",
        "beneficiary_type": "widow",
        "month_year": "March 2025",
    },
    {
        "district_code": "BR001",
        "district_name": "Patna",
        "state": "Bihar",
        "scheme_name": "NSP Scholarship",
        "benefit_amount": "₹10,000",
        "story_text": "A first-generation college student from Patna got a scholarship worth ₹10,000 through the National Scholarship Portal.",
        "beneficiary_type": "student",
        "month_year": "February 2025",
    },
    {
        "district_code": "OD001",
        "district_name": "Bhubaneswar",
        "state": "Odisha",
        "scheme_name": "PM Mudra Yojana",
        "benefit_amount": "₹50,000",
        "story_text": "A self-help group leader from Bhubaneswar got a Mudra loan of ₹50,000 to start a pickle-making business.",
        "beneficiary_type": "self_employed",
        "month_year": "January 2025",
    },
    {
        "district_code": "TN001",
        "district_name": "Chennai",
        "state": "Tamil Nadu",
        "scheme_name": "PM Ujjwala Yojana",
        "benefit_amount": "Free LPG Connection",
        "story_text": "A mother of three from Chennai received a free LPG connection under Ujjwala Yojana — no more cooking on firewood.",
        "beneficiary_type": "woman",
        "month_year": "June 2025",
    },
]

OFFICES = [
    {
        "district_code": "MH001",
        "district_name": "Nashik",
        "state": "Maharashtra",
        "scheme_category": "agriculture",
        "office_name": "District Agriculture Office, Nashik",
        "address": "District Agriculture Office, New Administrative Building, Nashik - 422001",
        "phone": "0253-2316501",
        "timing": "Mon-Sat 10:00 AM - 5:00 PM",
        "maps_url": "https://maps.google.com/?q=District+Agriculture+Office+Nashik"
    },
    {
        "district_code": "MH001",
        "district_name": "Nashik",
        "state": "Maharashtra",
        "scheme_category": "social_welfare",
        "office_name": "District Social Welfare Office, Nashik",
        "address": "District Social Welfare Office, Collector Campus, Nashik - 422001",
        "phone": "0253-2307155",
        "timing": "Mon-Sat 10:00 AM - 5:00 PM",
        "maps_url": "https://maps.google.com/?q=District+Social+Welfare+Office+Nashik"
    },
    {
        "district_code": "UP001",
        "district_name": "Lucknow",
        "state": "Uttar Pradesh",
        "scheme_category": "agriculture",
        "office_name": "District Agriculture Office, Lucknow",
        "address": "Krishi Bhawan, 8 Kanpur Road, Lucknow - 226001",
        "phone": "0522-2237282",
        "timing": "Mon-Sat 10:00 AM - 5:00 PM",
        "maps_url": "https://maps.google.com/?q=Krishi+Bhawan+Lucknow"
    },
    {
        "district_code": "UP001",
        "district_name": "Lucknow",
        "state": "Uttar Pradesh",
        "scheme_category": "housing",
        "office_name": "DUDA / Urban Local Body Office, Lucknow",
        "address": "Lucknow Nagar Nigam, Lalbagh, Lucknow - 226001",
        "phone": "0522-2208400",
        "timing": "Mon-Sat 10:00 AM - 5:00 PM",
        "maps_url": "https://maps.google.com/?q=Lucknow+Nagar+Nigam+Lalbagh"
    },
    {
        "district_code": "BR001",
        "district_name": "Patna",
        "state": "Bihar",
        "scheme_category": "education",
        "office_name": "District Education Office, Patna",
        "address": "District Education Office, Bankipore, Patna - 800001",
        "phone": "0612-2219234",
        "timing": "Mon-Sat 10:00 AM - 5:00 PM",
        "maps_url": "https://maps.google.com/?q=District+Education+Office+Patna"
    },
]
