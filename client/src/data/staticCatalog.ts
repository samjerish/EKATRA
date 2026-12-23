import { ApplicationGuide, GovernmentDocument } from "../types";

export const STATIC_DOCUMENTS: GovernmentDocument[] = [
  {
    "_id": "doc-1",
    "slug": "aadhaar-card",
    "name": "Aadhaar Card",
    "shortName": "Aadhaar",
    "categoryId": {
      "_id": "cat-1",
      "name": "Identity and Citizenship",
      "slug": "identity-and-citizenship",
      "description": "Core national identity, address, electoral, and international travel documents.",
      "icon": "IdCard",
      "sortOrder": 1
    },
    "description": "A 12-digit unique identification number issued by UIDAI to residents of India based on biometric and demographic data.",
    "purpose": "Serves as a widely accepted proof of identity and proof of address for banking, telecom, welfare benefits, and digital services.",
    "benefits": [
      "Accepted as e-KYC proof across banks, telecom operators, and public services.",
      "Enables instant online e-PAN, DigiLocker integration, and Direct Benefit Transfer (DBT).",
      "Digital e-Aadhaar downloaded from myAadhaar carries the same validity as the physical letter."
    ],
    "eligibility": [
      "Any resident of India who has resided in India for 182 days or more in the 12 months preceding enrolment.",
      "Minors and infants may be enrolled as Baal Aadhaar linked to a parent or guardian."
    ],
    "requiredDocuments": [
      "Proof of Identity (PoI) such as Passport, PAN, or Voter ID",
      "Proof of Address (PoA) such as Passport, Utility Bill (recent), or Bank Statement",
      "Proof of Date of Birth (PoB) such as Birth Certificate or 10th Marksheet",
      "Proof of Relationship (for Head-of-Family based enrolment or minors)"
    ],
    "issuingAuthority": "Unique Identification Authority of India (UIDAI)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://myaadhaar.uidai.gov.in",
    "officialInformationUrl": "https://uidai.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Gather valid supporting documents",
        "description": "Prepare one original Proof of Identity, Proof of Address, and Proof of Date of Birth accepted on UIDAI’s latest list.",
        "mode": "offline"
      },
      {
        "stepNumber": 2,
        "title": "Book an Aadhaar Seva Kendra slot",
        "description": "Open the official UIDAI appointment portal, select your city and nearest ASK centre, and book a convenient date and time.",
        "mode": "online",
        "tip": "New enrolment is free of cost; do not pay intermediaries."
      },
      {
        "stepNumber": 3,
        "title": "Complete biometric capture & receive EID slip",
        "description": "Visit the centre with originals. Officials scan documents, capture fingerprints, iris scans, and photograph, and issue an acknowledgement slip containing your 28-digit Enrolment ID.",
        "mode": "offline"
      },
      {
        "stepNumber": 4,
        "title": "Track status and download e-Aadhaar",
        "description": "Check enrolment progress on myaadhaar.uidai.gov.in using your EID. Once generated, download your password-protected e-Aadhaar PDF.",
        "mode": "online",
        "tip": "The e-Aadhaar password is typically the first 4 letters of your name in CAPITALS followed by your birth year."
      }
    ],
    "offlineProcedure": "Book an appointment online or walk into an authorised Aadhaar Seva Kendra (ASK) or bank/post-office enrolment centre with original PoI, PoA, and PoB documents. Biometrics (fingerprints, iris, photo) are captured in person.",
    "verificationAndAppointment": "Biometric capture requires a physical visit to an Aadhaar Seva Kendra. Use the official UIDAI appointment portal to choose a time slot and avoid queues.",
    "trackingProcedure": "Visit myaadhaar.uidai.gov.in and enter your 28-digit Enrolment ID (EID) or Service Request Number (SRN) to check generation or update status.",
    "fees": "New enrolment: Free. e-Aadhaar download: Free. Demographic update: ₹75. Biometric update (regular): ₹125 (mandatory child updates at ages 5 & 15 are free). PVC card order: ₹75. Confirm latest schedule on uidai.gov.in.",
    "processingTime": "Typically 7–30 days after enrolment verification (may vary).",
    "renewalInformation": "Aadhaar does not expire, though UIDAI recommends updating supporting identity/address documents every 10 years and completing mandatory biometric updates for children at ages 5 and 15.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "0_17",
    "ageLabel": "Childhood & All Ages (0+)",
    "ageSortOrder": 2,
    "lifeStages": [
      "childhood",
      "education",
      "turning_18"
    ],
    "tags": [
      "identity",
      "uidai",
      "ekyc",
      "address",
      "biometric"
    ],
    "faqs": [
      {
        "question": "Can I apply for a brand-new Aadhaar completely online?",
        "answer": "No. Initial enrolment requires in-person biometric capture at an Aadhaar Seva Kendra. Only updates (such as address updates with valid PoA) and e-Aadhaar downloads are available online."
      },
      {
        "question": "Should I store my Aadhaar number on third-party sites?",
        "answer": "Prefer Masked Aadhaar (showing only the last 4 digits) wherever permissible, and never enter Aadhaar numbers during basic registration on independent apps like EKATRA."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime (recommended document update every 10 years)",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-2",
    "slug": "pan-card",
    "name": "PAN Card",
    "shortName": "PAN",
    "categoryId": {
      "_id": "cat-3",
      "name": "Finance and Taxation",
      "slug": "finance-and-taxation",
      "description": "Taxpayer identifiers, banking KYC, and personal tax compliance records.",
      "icon": "Landmark",
      "sortOrder": 3
    },
    "description": "Permanent Account Number (10-character alphanumeric identifier) issued by the Income Tax Department of India.",
    "purpose": "Required for filing Income Tax Returns, opening full bank accounts, high-value financial transactions, mutual funds, and salaried employment onboarding.",
    "benefits": [
      "Lifetime unique taxpayer identifier unaffected by address changes.",
      "Instant paperless e-PAN available free of cost for eligible Aadhaar holders.",
      "Mandatory reference for TDS tracking, AIS/Form 26AS, and financial investments."
    ],
    "eligibility": [
      "Any Indian citizen, resident, NRI, minor (through guardian), company, or taxable entity.",
      "For Instant e-PAN: valid Aadhaar linked with an active mobile number and no existing PAN."
    ],
    "requiredDocuments": [
      "Aadhaar Card (for Instant e-PAN via OTP e-KYC)",
      "Proof of Identity, Address, and Date of Birth (for physical PAN via Protean or UTIITSL)",
      "Two passport-size photographs (if using physical submission route)"
    ],
    "issuingAuthority": "Income Tax Department (via Protean / UTIITSL)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.incometax.gov.in",
    "officialInformationUrl": "https://onlineservices.proteantech.in/paam/endUserRegisterContact.html",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Choose your application channel",
        "description": "Use incometax.gov.in for a free digital Instant e-PAN (requires Aadhaar-mobile link), or select Protean / UTIITSL for a physical PAN card.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Complete e-KYC or Form 49A details",
        "description": "Enter your name, date of birth, and address exactly matching your supporting identity proof. Verify via Aadhaar OTP.",
        "mode": "online",
        "tip": "Name mismatches between PAN and Aadhaar can block future linking and ITR filing."
      },
      {
        "stepNumber": 3,
        "title": "Pay the official fee (physical card only)",
        "description": "Instant e-PAN requires zero fee. For physical card issuance via Protean or UTIITSL, complete the online fee payment and save the acknowledgement receipt.",
        "mode": "online"
      },
      {
        "stepNumber": 4,
        "title": "Download e-PAN and track dispatch",
        "description": "Download your digitally signed e-PAN PDF once approved and track courier dispatch via the acknowledgement number.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Download Form 49A (Indian citizens), fill it in block letters, attach photographs and self-attested copies of PoI/PoA/PoB, and submit at an authorised Protean (formerly NSDL) or UTIITSL TIN-FC centre.",
    "verificationAndAppointment": "Online Aadhaar e-KYC requires no physical appointment. Non-Aadhaar paper submissions require document verification at the TIN-FC counter.",
    "trackingProcedure": "Track using the 15-digit acknowledgement number on Protean or UTIITSL portals, or log in to incometax.gov.in for Instant e-PAN status.",
    "fees": "Instant e-PAN: Free. Physical PAN Card (Indian address): approx. ₹91 + GST (around ₹107 total). Foreign address: approx. ₹862 + GST. Confirm current fee at payment screen.",
    "processingTime": "Instant e-PAN: minutes to hours. Physical PAN dispatch: typically 10–20 working days.",
    "renewalInformation": "PAN never expires. Only apply for corrections/reprint (Form CR) if your name, DOB, photo, signature, or card condition needs updating.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "18_21",
    "ageLabel": "Turning 18 (18+ years)",
    "ageSortOrder": 10,
    "lifeStages": [
      "turning_18",
      "higher_education",
      "employment",
      "business_owner"
    ],
    "tags": [
      "tax",
      "finance",
      "pan",
      "incometax",
      "banking"
    ],
    "faqs": [
      {
        "question": "Can a citizen hold two PAN cards?",
        "answer": "No. Holding more than one PAN is illegal under Section 272B of the Income Tax Act. Surrender duplicates promptly."
      },
      {
        "question": "Is Instant e-PAN valid for employment and banking?",
        "answer": "Yes. Instant e-PAN carries a digitally signed QR code and holds the same legal validity as a physical PAN card."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-3",
    "slug": "voter-id",
    "name": "Voter ID (EPIC)",
    "shortName": "Voter ID",
    "categoryId": {
      "_id": "cat-1",
      "name": "Identity and Citizenship",
      "slug": "identity-and-citizenship",
      "description": "Core national identity, address, electoral, and international travel documents.",
      "icon": "IdCard",
      "sortOrder": 1
    },
    "description": "Electors Photo Identity Card (EPIC) issued by the Election Commission of India to eligible citizens registered on the electoral roll.",
    "purpose": "Confirms voter registration for general and state elections and serves as an official photo identity and address proof.",
    "benefits": [
      "Enables participation in Lok Sabha, Vidhan Sabha, and local body elections.",
      "Completely free registration, digital e-EPIC download, and corrections.",
      "Accepted nationwide as official government photo ID."
    ],
    "eligibility": [
      "Must be a citizen of India.",
      "Must be 18 years or older on the qualifying date (advance applications accepted for those turning 18 soon).",
      "Must be ordinarily resident in the constituency where registering."
    ],
    "requiredDocuments": [
      "Recent passport-size colour photograph",
      "Proof of Date of Birth (Birth Certificate, 10th Marksheet, Aadhaar, or Passport)",
      "Proof of Ordinary Residence (Utility bill, Aadhaar, Rent Agreement, or Bank Passbook)"
    ],
    "issuingAuthority": "Election Commission of India (ECI)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://voters.eci.gov.in",
    "officialInformationUrl": "https://voters.eci.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Create an account on Voters’ Services Portal",
        "description": "Visit voters.eci.gov.in and register using your mobile number or email.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Fill Form 6 for new electors",
        "description": "Select your State, District, and Assembly Constituency, then enter personal details, family details, and address.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Upload photograph and proofs",
        "description": "Upload a clear passport-size photo along with scanned age proof and residence proof, then submit to generate a Reference ID.",
        "mode": "online"
      },
      {
        "stepNumber": 4,
        "title": "Complete BLO verification & download e-EPIC",
        "description": "Respond to your assigned BLO for field confirmation. Once approved, download your digital e-EPIC from voters.eci.gov.in.",
        "mode": "both"
      }
    ],
    "offlineProcedure": "Submit physical Form 6 along with supporting document copies to the local Booth Level Officer (BLO) or Electoral Registration Officer (ERO).",
    "verificationAndAppointment": "A Booth Level Officer (BLO) may visit your residential address or call to confirm ordinary residence before approving electoral roll inclusion.",
    "trackingProcedure": "Sign in at voters.eci.gov.in and enter your Reference ID under \"Track Application Status\".",
    "fees": "Free of cost for Form 6 (new enrolment), Form 8 (corrections/shifting), and e-EPIC download.",
    "processingTime": "Typically 2–6 weeks depending on Booth Level Officer (BLO) verification cycles.",
    "renewalInformation": "No periodic renewal required. Use Form 8 on voters.eci.gov.in to update your address after moving or to correct spelling errors.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "18_21",
    "ageLabel": "Age 18+ years",
    "ageSortOrder": 11,
    "lifeStages": [
      "turning_18"
    ],
    "tags": [
      "identity",
      "eci",
      "voter",
      "epic",
      "election"
    ],
    "faqs": [
      {
        "question": "Can I apply before turning 18?",
        "answer": "Yes. ECI allows eligible youth aged 17+ to submit Form 6 in advance for enrolment upon the next quarterly qualifying date."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime (update constituency via Form 8 when relocating)",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-4",
    "slug": "passport",
    "name": "Passport",
    "shortName": "Passport",
    "categoryId": {
      "_id": "cat-1",
      "name": "Identity and Citizenship",
      "slug": "identity-and-citizenship",
      "description": "Core national identity, address, electoral, and international travel documents.",
      "icon": "IdCard",
      "sortOrder": 1
    },
    "description": "Official international travel document issued by the Ministry of External Affairs certifying Indian citizenship and identity.",
    "purpose": "Mandatory for international travel, visas, overseas study or work, and accepted as gold-standard identity and address proof.",
    "benefits": [
      "Enables international travel and consular protection abroad.",
      "Serves as proof of identity, address, age, and citizenship.",
      "Available under Normal and Tatkaal (expedited) schemes."
    ],
    "eligibility": [
      "Citizens of India (by birth, descent, registration, or naturalisation).",
      "Minors require parental/guardian consent and accompanying documentation."
    ],
    "requiredDocuments": [
      "Proof of Present Address (Aadhaar, Utility Bill, Bank Passbook, or Rent Agreement)",
      "Proof of Date of Birth (Birth Certificate, 10th Marksheet, or PAN)",
      "Non-ECR eligibility proof (such as 10th pass certificate, if applicable)",
      "Annexure forms if applying for minors or Tatkaal scheme"
    ],
    "issuingAuthority": "Ministry of External Affairs — Passport Seva",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.passportindia.gov.in",
    "officialInformationUrl": "https://www.passportindia.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Register on Passport Seva Portal",
        "description": "Create an account at passportindia.gov.in and select \"Apply for Fresh Passport / Re-issue of Passport\".",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Fill the online application form",
        "description": "Carefully enter personal, family, present address, and emergency contact details matching your official proofs.",
        "mode": "online",
        "tip": "Errors can delay police verification; review the preview PDF thoroughly before submitting."
      },
      {
        "stepNumber": 3,
        "title": "Pay fee and book PSK / POPSK appointment",
        "description": "Complete online payment and choose your nearest Passport Seva Kendra or Post Office PSK slot. Print the appointment receipt.",
        "mode": "online"
      },
      {
        "stepNumber": 4,
        "title": "Attend in-person verification",
        "description": "Visit the PSK on time with all original documents plus self-attested copies for biometrics and officer review.",
        "mode": "offline"
      },
      {
        "stepNumber": 5,
        "title": "Complete police verification & receive dispatch",
        "description": "Cooperate with local police address verification. Track printing and Speed Post dispatch on passportindia.gov.in.",
        "mode": "both"
      }
    ],
    "offlineProcedure": "Applications are filled online via Passport Seva, followed by a mandatory in-person appointment at a Passport Seva Kendra (PSK) or Post Office PSK (POPSK) with original documents.",
    "verificationAndAppointment": "Mandatory in-person biometrics and document verification at PSK/POPSK, followed by police verification at your residential address where applicable.",
    "trackingProcedure": "Use your 15-character File Number and Date of Birth on passportindia.gov.in under \"Track Application Status\".",
    "fees": "36-page booklet: Normal ₹1,500 | Tatkaal ₹3,500. 60-page booklet: Normal ₹2,000 | Tatkaal ₹4,000. Verify exact fee using the Passport Seva fee calculator.",
    "processingTime": "Normal: typically 2–6 weeks including police verification. Tatkaal: faster dispatch subject to eligibility.",
    "renewalInformation": "Adult passports are typically valid for 10 years; minor passports for 5 years or until age 18. Apply for re-issue up to 1 year before expiry on Passport Seva.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "18_plus",
    "ageLabel": "All Ages (Adult 18+ renewal 10 yrs)",
    "ageSortOrder": 20,
    "lifeStages": [
      "education",
      "turning_18",
      "higher_education",
      "employment"
    ],
    "tags": [
      "travel",
      "passport",
      "mea",
      "citizenship",
      "identity"
    ],
    "faqs": [
      {
        "question": "Is police verification required for every new adult passport?",
        "answer": "Yes, most new adult applications undergo either pre- or post-issuance police verification at the present residential address."
      }
    ],
    "hasExpiry": true,
    "typicalValidity": "10 years (adults) / 5 years or till age 18 (minors)",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-5",
    "slug": "birth-certificate",
    "name": "Birth Certificate",
    "shortName": "Birth Cert",
    "categoryId": {
      "_id": "cat-9",
      "name": "Family and Civil Registration",
      "slug": "family-and-civil-registration",
      "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
      "icon": "Users",
      "sortOrder": 9
    },
    "description": "Official legal record of a person’s birth issued under the Registration of Births and Deaths Act by the municipal or panchayat registrar.",
    "purpose": "Foundational proof of date and place of birth required for school admissions, passports, Aadhaar enrolment, and legal records.",
    "benefits": [
      "Accepted as conclusive statutory proof of birth date and parentage.",
      "Digitally downloadable for records registered on CRS or linked state portals.",
      "Lifetime validity once issued."
    ],
    "eligibility": [
      "All births occurring in India (hospital births are typically reported directly by the institution; home births by the family)."
    ],
    "requiredDocuments": [
      "Hospital birth report / discharge summary (for institutional births)",
      "Identity proof of both parents",
      "Address proof of parents",
      "Delayed registration magistrate order/affidavit (if reporting after 1 year)"
    ],
    "issuingAuthority": "Office of the Registrar General & Census Commissioner (CRS) / Local Municipal Body",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://crsorgi.gov.in",
    "officialInformationUrl": "https://crsorgi.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Confirm hospital reporting or gather birth record",
        "description": "Obtain the hospital birth summary or record date/place details for home births.",
        "mode": "offline"
      },
      {
        "stepNumber": 2,
        "title": "Register on CRS or local municipal portal",
        "description": "Access crsorgi.gov.in (or your state’s dedicated portal) to file birth details within 21 days of birth.",
        "mode": "online",
        "tip": "Delayed filings beyond 21 days attract state-specific late fees or approvals."
      },
      {
        "stepNumber": 3,
        "title": "Verify parent details & download certificate",
        "description": "Confirm spelling of child and parent names carefully before finalising, then download the signed PDF certificate.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Submit birth details and supporting documents to the local Municipal Corporation, Municipality, or Gram Panchayat Registrar of Births and Deaths.",
    "verificationAndAppointment": "Delayed registrations beyond 30 days / 1 year require supporting affidavits and executive magistrate approval depending on state law.",
    "trackingProcedure": "Track and download registered digital certificates via crsorgi.gov.in or your state municipal e-portal.",
    "fees": "Registration within 21 days is generally free. Nominal copy/late-registration fees apply per state municipal rules — verify on your local municipal or CRS portal.",
    "processingTime": "Usually 7–21 days for timely registration; longer for delayed registrations.",
    "renewalInformation": "Does not expire. Name additions or corrections follow state registrar procedures.",
    "applicableStates": [
      "All India (State-implemented via CRS/Municipal portals)"
    ],
    "ageGroup": "0_17",
    "ageLabel": "At Birth (0+ years)",
    "ageSortOrder": 1,
    "lifeStages": [
      "childhood",
      "education",
      "family"
    ],
    "tags": [
      "birth",
      "civil",
      "crs",
      "dob",
      "family"
    ],
    "faqs": [
      {
        "question": "Can older birth certificates be downloaded online?",
        "answer": "Only records digitised by your local municipality or registered on the Civil Registration System (CRS) appear online. Older records require visiting the issuing office."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "partially_verified",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-6",
    "slug": "marriage-certificate",
    "name": "Marriage Certificate",
    "shortName": "Marriage Cert",
    "categoryId": {
      "_id": "cat-9",
      "name": "Family and Civil Registration",
      "slug": "family-and-civil-registration",
      "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
      "icon": "Users",
      "sortOrder": 9
    },
    "description": "Official legal document certifying the solemnisation and registration of marriage under applicable Indian law.",
    "purpose": "Establishes legal marital status for passport spouse endorsement, visas, joint bank accounts, insurance nominations, and property/inheritance matters.",
    "benefits": [
      "Conclusive legal proof of marriage across India and foreign embassies.",
      "Required for spouse visa applications and name-change updates."
    ],
    "eligibility": [
      "Couples meeting statutory minimum age and eligibility requirements under the Hindu Marriage Act, Special Marriage Act, or relevant state registration act."
    ],
    "requiredDocuments": [
      "Identity and age proof of both spouses (Aadhaar, PAN, Passport, or 10th Marksheet)",
      "Address proof of both spouses",
      "Passport-size photographs and wedding photographs / invitation card",
      "Affidavit of marital status and witness ID proofs (typically 2–3 witnesses)"
    ],
    "issuingAuthority": "Sub-Divisional Magistrate / Marriage Registrar (State Government)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://services.india.gov.in",
    "officialInformationUrl": "https://services.india.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Locate your state’s official portal",
        "description": "Visit services.india.gov.in and search \"Marriage Certificate\" filtered by your state to find the official .gov.in portal.",
        "mode": "online",
        "tip": "Exact fees, forms, and witness counts vary by state and Act — verify before booking."
      },
      {
        "stepNumber": 2,
        "title": "Submit application & upload documents",
        "description": "Fill spouse details, marriage date, venue, and upload required ID, age, address, and wedding proof documents.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Attend Registrar appointment with witnesses",
        "description": "Appear with your spouse and witnesses carrying original ID proofs to sign the marriage register.",
        "mode": "offline"
      }
    ],
    "offlineProcedure": "Book or visit the District/Sub-Registrar Marriage Office with both spouses, witnesses, and original supporting documents.",
    "verificationAndAppointment": "Physical presence of both spouses and required witnesses is typically mandatory on the registration appointment date.",
    "trackingProcedure": "Track using the acknowledgement number on your respective state e-District portal.",
    "fees": "Varies by state and governing Act — requires verification on your state e-District or Marriage Registrar portal.",
    "processingTime": "Varies by state and statutory notice period (Special Marriage Act typically requires a 30-day notice period).",
    "renewalInformation": "Does not expire. Duplicate copies can be requested from the issuing registrar.",
    "applicableStates": [
      "State-specific portal & rules"
    ],
    "ageGroup": "21_plus",
    "ageLabel": "Legal Marriage Age (18/21+)",
    "ageSortOrder": 30,
    "lifeStages": [
      "marriage",
      "family"
    ],
    "tags": [
      "marriage",
      "civil",
      "family",
      "state"
    ],
    "faqs": [
      {
        "question": "Are fees and rules identical across Indian states?",
        "answer": "No. Registration fees, number of witnesses, and portal URLs vary by state and whether registered under the Hindu Marriage Act or Special Marriage Act."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "requires_verification",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-7",
    "slug": "learners-licence",
    "name": "Learner's Licence",
    "shortName": "LL",
    "categoryId": {
      "_id": "cat-5",
      "name": "Transport",
      "slug": "transport",
      "description": "Learner licences, driving licences, vehicle registration, and permits.",
      "icon": "Car",
      "sortOrder": 5
    },
    "description": "Provisional driving permit issued under the Motor Vehicles Act allowing a holder to learn driving on public roads before obtaining a permanent Driving Licence.",
    "purpose": "Statutory prerequisite for applying for a permanent Driving Licence (DL) in India.",
    "benefits": [
      "Allows legal practice driving accompanied by a licensed driver with an \"L\" plate displayed.",
      "Many states support contactless Aadhaar e-KYC online LL testing."
    ],
    "eligibility": [
      "Age 16+ for gearless two-wheelers up to 50cc (with parent/guardian consent).",
      "Age 18+ for standard private motor vehicles (two-wheeler with gear / LMV)."
    ],
    "requiredDocuments": [
      "Proof of Age and Address (Aadhaar, Passport, Birth Certificate, or 10th Marksheet)",
      "Self-declaration of physical fitness (Form 1) or Medical Certificate (Form 1A if aged 40+ or commercial)",
      "Passport-size photograph and scanned signature"
    ],
    "issuingAuthority": "Ministry of Road Transport & Highways (MoRTH) / State RTO via Sarathi Parivahan",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://sarathi.parivahan.gov.in",
    "officialInformationUrl": "https://parivahan.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Select your state on Sarathi Parivahan",
        "description": "Open sarathi.parivahan.gov.in, choose your state, and select \"Apply for Learner Licence\".",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Verify via Aadhaar or upload documents",
        "description": "Enter vehicle class (e.g., MCWG, LMV), complete Form 1 self-declaration, and upload photo/signature if prompted.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Pay the application fee & take the LL test",
        "description": "Complete online payment and take the mandatory road-signs quiz (online or at your chosen RTO slot).",
        "mode": "both",
        "tip": "Study basic traffic signs before starting the timed quiz."
      }
    ],
    "offlineProcedure": "Submit Form 2 with originals at your local RTO and take the computerised road-safety test at the centre.",
    "verificationAndAppointment": "States offering Aadhaar-based contactless LL let you complete the online test from home; otherwise book an RTO test slot.",
    "trackingProcedure": "Track using your Application Number and Date of Birth under \"Application Status\" on sarathi.parivahan.gov.in.",
    "fees": "Indicative central fee: approx. ₹150–₹200 per vehicle class plus test fee (varies by state). Confirm exact amount on Sarathi Parivahan.",
    "processingTime": "Same day (contactless e-KYC test) to 1–2 weeks depending on RTO slot.",
    "renewalInformation": "Valid for 6 months. You may apply for a permanent Driving Licence after holding a Learner’s Licence for at least 30 days.",
    "applicableStates": [
      "All India (via State RTOs on Sarathi)"
    ],
    "ageGroup": "18_21",
    "ageLabel": "Age 16 (50cc) / 18+ years",
    "ageSortOrder": 12,
    "lifeStages": [
      "turning_18",
      "employment"
    ],
    "tags": [
      "transport",
      "driving",
      "rto",
      "parivahan",
      "learner"
    ],
    "faqs": [
      {
        "question": "When can I apply for a permanent Driving Licence after getting an LL?",
        "answer": "You must hold a valid Learner’s Licence for at least 30 days before applying for the permanent Driving Licence test, and before it expires at 6 months."
      }
    ],
    "hasExpiry": true,
    "typicalValidity": "6 months",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-8",
    "slug": "driving-licence",
    "name": "Driving Licence",
    "shortName": "DL",
    "categoryId": {
      "_id": "cat-5",
      "name": "Transport",
      "slug": "transport",
      "description": "Learner licences, driving licences, vehicle registration, and permits.",
      "icon": "Car",
      "sortOrder": 5
    },
    "description": "Permanent government-issued licence authorising a citizen to drive specified classes of motor vehicles across India.",
    "purpose": "Legal requirement to operate a motor vehicle on public roads and accepted nationwide as photo identity and address proof.",
    "benefits": [
      "Valid nationwide across all Indian states and union territories.",
      "Digital DL fetched in DigiLocker / mParivahan is legally equivalent to the physical card."
    ],
    "eligibility": [
      "Must hold a valid Learner’s Licence for at least 30 days (and within its 6-month validity) for the requested vehicle class."
    ],
    "requiredDocuments": [
      "Valid Learner’s Licence (LL) number",
      "Application Form 4 (generated online)",
      "Identity and Address Proof originals for RTO check",
      "Medical Certificate Form 1A (if applicable)"
    ],
    "issuingAuthority": "Ministry of Road Transport & Highways (MoRTH) / State RTO",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://sarathi.parivahan.gov.in",
    "officialInformationUrl": "https://parivahan.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Start Driving Licence application on Sarathi",
        "description": "Visit sarathi.parivahan.gov.in, choose your state, click \"Apply for Driving Licence\", and enter your Learner’s Licence number and DOB.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Pay fee & book RTO driving test slot",
        "description": "Verify pre-filled details, pay the state-specific DL fee, and reserve your practical test date at the RTO.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Pass practical driving test",
        "description": "Bring your printed receipt, valid LL, and original documents to the RTO track to complete the driving test.",
        "mode": "offline"
      },
      {
        "stepNumber": 4,
        "title": "Receive smart card & add to DigiLocker",
        "description": "Once approved, fetch your digital DL in DigiLocker/mParivahan while waiting for postal dispatch of the physical card.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Attend the practical driving skill test at your selected RTO track or accredited driving training centre with your own/arranged vehicle.",
    "verificationAndAppointment": "Mandatory in-person practical driving test and biometric/document verification at the RTO.",
    "trackingProcedure": "Track under \"Application Status\" on sarathi.parivahan.gov.in and download the digital copy via DigiLocker or mParivahan.",
    "fees": "Indicative central fee: approx. ₹300–₹500 (including smart card / test fees, varies by state). Confirm exact fee on Sarathi Parivahan.",
    "processingTime": "Typically 7–30 days after passing the practical driving test.",
    "renewalInformation": "Non-transport DLs are typically valid for 20 years or until age 40 (whichever is earlier), then renewed periodically. Apply for renewal on Sarathi Parivahan.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "18_21",
    "ageLabel": "Age 18+ years",
    "ageSortOrder": 13,
    "lifeStages": [
      "turning_18",
      "employment"
    ],
    "tags": [
      "transport",
      "driving",
      "dl",
      "rto",
      "parivahan"
    ],
    "faqs": [
      {
        "question": "Is DigiLocker Driving Licence valid during traffic checks?",
        "answer": "Yes. Digital DLs presented in DigiLocker or mParivahan are legally recognised under the Motor Vehicles Act and IT Act."
      }
    ],
    "hasExpiry": true,
    "typicalValidity": "Up to 20 years or age 40 (non-transport)",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-9",
    "slug": "ration-card",
    "name": "Ration Card",
    "shortName": "Ration Card",
    "categoryId": {
      "_id": "cat-7",
      "name": "Healthcare and Welfare",
      "slug": "healthcare-and-welfare",
      "description": "Ration cards, income certificates, community certificates, and public welfare access.",
      "icon": "HeartHandshake",
      "sortOrder": 7
    },
    "description": "Household document issued by State Governments under the National Food Security Act (NFSA) for subsidised food grains and welfare eligibility.",
    "purpose": "Provides household access to Public Distribution System (PDS) rations and functions as a recognised family/address proof.",
    "benefits": [
      "Subsidised food grains for eligible NFSA priority households.",
      "Supports One Nation One Ration Card (ONORC) portability across India.",
      "Serves as household proof for several state welfare schemes."
    ],
    "eligibility": [
      "Eligible resident households meeting state-specific NFSA income and inclusion criteria."
    ],
    "requiredDocuments": [
      "Aadhaar cards of household head and family members",
      "Proof of residence (Utility bill, Rent agreement, or Voter ID)",
      "Income certificate / family details (where required by state)",
      "Surrender certificate if previously enrolled in another state"
    ],
    "issuingAuthority": "State Food & Civil Supplies Department (coordinated via NFSA)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://nfsa.gov.in",
    "officialInformationUrl": "https://nfsa.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Find your State Food Portal",
        "description": "Visit nfsa.gov.in and navigate to the State/UT Food Portals directory to open your state’s official website.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Submit family member & income details",
        "description": "Enter head-of-family information, member details, address, and upload requested identity/residence proofs.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Complete verification & download e-Ration card",
        "description": "Cooperate with local supply office verification if contacted. Download the approved ration card via your state portal or DigiLocker.",
        "mode": "both"
      }
    ],
    "offlineProcedure": "Submit the household ration card application form at your local Taluk/Block Food & Civil Supplies Office or Common Service Centre (CSC).",
    "verificationAndAppointment": "State food officials conduct address/eligibility verification and Aadhaar seeding for listed family members.",
    "trackingProcedure": "Track status via your state Food & Civil Supplies portal linked from nfsa.gov.in.",
    "fees": "Nominal or free depending on state food department rules — verify on your state PDS portal via nfsa.gov.in.",
    "processingTime": "Typically 15–45 days after field verification (varies by state).",
    "renewalInformation": "Periodicity and e-KYC updates vary by state government notices.",
    "applicableStates": [
      "All India (State-implemented PDS portals)"
    ],
    "ageGroup": "18_plus",
    "ageLabel": "Household / Family",
    "ageSortOrder": 21,
    "lifeStages": [
      "marriage",
      "family",
      "retirement"
    ],
    "tags": [
      "welfare",
      "pds",
      "nfsa",
      "food",
      "family"
    ],
    "faqs": [
      {
        "question": "Can I use my ration card in another state after relocating?",
        "answer": "Under ONORC, eligible NFSA beneficiaries can access food entitlements from fair price shops nationwide using Aadhaar authentication."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Subject to periodic state e-KYC/revision",
    "verificationStatus": "partially_verified",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-10",
    "slug": "income-certificate",
    "name": "Income Certificate",
    "shortName": "Income Cert",
    "categoryId": {
      "_id": "cat-7",
      "name": "Healthcare and Welfare",
      "slug": "healthcare-and-welfare",
      "description": "Ration cards, income certificates, community certificates, and public welfare access.",
      "icon": "HeartHandshake",
      "sortOrder": 7
    },
    "description": "Official certificate issued by the District Revenue / Tehsil authority declaring a citizen or household’s annual income from all sources.",
    "purpose": "Required for income-based scholarships, fee concessions, EWS/welfare eligibility, and state subsidy applications.",
    "benefits": [
      "Unlocks scholarships, tuition waivers, and targeted government welfare benefits.",
      "Available digitally through state e-District portals and often fetchable in DigiLocker."
    ],
    "eligibility": [
      "Residents applying for schemes or education admissions that require official proof of annual family income."
    ],
    "requiredDocuments": [
      "Identity proof (Aadhaar / Voter ID) and Address proof",
      "Salary slips, ITR acknowledgement, or self-declaration income affidavit",
      "Ration card or family member list (state dependent)"
    ],
    "issuingAuthority": "State Revenue Department / Tehsildar / District Magistrate",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://services.india.gov.in",
    "officialInformationUrl": "https://services.india.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Open your state e-District portal",
        "description": "Locate your state’s official Income Certificate service via services.india.gov.in.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Upload income & residence proofs",
        "description": "Fill household annual income details and attach salary slips, ITR, or self-declaration affidavit as mandated by your state.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Track & download digitally signed certificate",
        "description": "Download the signed certificate from e-District or DigiLocker once approved by the Tehsildar/revenue officer.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Apply through your local Tehsil office, Revenue Inspector, or authorised Seva/CSC kiosk with supporting income proofs.",
    "verificationAndAppointment": "Local revenue officials verify household income details before digital signature and issuance.",
    "trackingProcedure": "Check acknowledgement status on your state’s e-District portal.",
    "fees": "Varies by state e-District portal (often nominal ₹15–₹100 or free for select categories) — requires verification on your state portal.",
    "processingTime": "Typically 7–21 working days (varies by state).",
    "renewalInformation": "Usually valid for 1 financial year (some states offer 3-year validity). Renew before applying for new scholarships or subsidies.",
    "applicableStates": [
      "State-specific portal & rules"
    ],
    "ageGroup": "0_17",
    "ageLabel": "School / Scholarship Age",
    "ageSortOrder": 6,
    "lifeStages": [
      "education",
      "higher_education",
      "family"
    ],
    "tags": [
      "welfare",
      "scholarship",
      "income",
      "revenue",
      "state"
    ],
    "faqs": [
      {
        "question": "Does an income certificate expire?",
        "answer": "Yes. Most Indian states limit validity to 1 financial year (occasionally 3 years). Always check the expiry date printed on your certificate."
      }
    ],
    "hasExpiry": true,
    "typicalValidity": "1 financial year (varies by state)",
    "verificationStatus": "partially_verified",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-11",
    "slug": "community-caste-certificate",
    "name": "Community / Caste Certificate",
    "shortName": "Caste Cert",
    "categoryId": {
      "_id": "cat-7",
      "name": "Healthcare and Welfare",
      "slug": "healthcare-and-welfare",
      "description": "Ration cards, income certificates, community certificates, and public welfare access.",
      "icon": "HeartHandshake",
      "sortOrder": 7
    },
    "description": "Official revenue certificate verifying belonging to a notified SC, ST, OBC, or other eligible community category under state/central lists.",
    "purpose": "Required when claiming statutory reservation benefits in education admissions, government recruitment, and designated welfare schemes.",
    "benefits": [
      "Establishes eligibility for notified reservation quotas and fee exemptions.",
      "Digitally verifiable certificates are supported via state portals and DigiLocker."
    ],
    "eligibility": [
      "Citizens belonging to notified Scheduled Castes, Scheduled Tribes, OBCs, or state-recognised categories fulfilling residency rules."
    ],
    "requiredDocuments": [
      "Proof of identity and residence in the issuing state",
      "Parent’s or blood relative’s existing caste certificate (if available)",
      "School leaving / birth record showing community entry (state dependent)",
      "Self-declaration / affidavit as required by the revenue office"
    ],
    "issuingAuthority": "State Revenue Department / Tehsildar / Sub-Divisional Magistrate",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://services.india.gov.in",
    "officialInformationUrl": "https://services.india.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Select your state e-District service",
        "description": "Find your state’s official Community/Caste Certificate page through services.india.gov.in.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Attach lineage & residency proofs",
        "description": "Submit application with parent’s certificate, school records, identity proof, and any required affidavit.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Verification & digital download",
        "description": "Respond to any revenue inspector inquiry and download the signed certificate upon approval.",
        "mode": "both"
      }
    ],
    "offlineProcedure": "Submit physical forms and lineage proofs at your Tehsil/SDM office or authorised state Seva centre.",
    "verificationAndAppointment": "Revenue officials verify family lineage, historical records, and residency claims prior to issuance.",
    "trackingProcedure": "Track using the application number on your state e-District portal.",
    "fees": "Varies by state — requires verification on your state e-District portal.",
    "processingTime": "Typically 15–30 working days (varies by state).",
    "renewalInformation": "SC/ST certificates are generally lifetime valid; OBC Non-Creamy Layer (NCL) certificates typically require annual renewal based on income thresholds.",
    "applicableStates": [
      "State-specific portal & rules"
    ],
    "ageGroup": "0_17",
    "ageLabel": "Education & Welfare Age",
    "ageSortOrder": 7,
    "lifeStages": [
      "education",
      "higher_education",
      "employment"
    ],
    "tags": [
      "welfare",
      "caste",
      "community",
      "reservation",
      "state"
    ],
    "faqs": [
      {
        "question": "Is an OBC Non-Creamy Layer certificate different from a basic community certificate?",
        "answer": "Yes. Central and state recruitment often require a recent Non-Creamy Layer (NCL) certificate issued for the relevant financial year."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime (SC/ST); OBC-NCL typically requires annual income update",
    "verificationStatus": "requires_verification",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-12",
    "slug": "residence-domicile-certificate",
    "name": "Residence / Domicile Certificate",
    "shortName": "Domicile",
    "categoryId": {
      "_id": "cat-9",
      "name": "Family and Civil Registration",
      "slug": "family-and-civil-registration",
      "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
      "icon": "Users",
      "sortOrder": 9
    },
    "description": "Official certificate confirming that a citizen is a permanent or long-term resident of a particular Indian state or union territory.",
    "purpose": "Used to establish eligibility for state-quota university seats, state government jobs, scholarships, and regional welfare schemes.",
    "benefits": [
      "Verifies state residency for educational and employment quotas.",
      "Accepted by revenue, education, and licensing authorities across the state."
    ],
    "eligibility": [
      "Citizens who have resided continuously in the state for the minimum period prescribed by state rules (often 5–15 years, or by birth/education)."
    ],
    "requiredDocuments": [
      "Identity proof (Aadhaar / Voter ID / Passport)",
      "Long-term address proof (utility bills, ration card, property deed, or rent records)",
      "School leaving / marksheets showing years studied in the state (if applicable)"
    ],
    "issuingAuthority": "State Revenue Department / Tehsildar / District Magistrate",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://services.india.gov.in",
    "officialInformationUrl": "https://services.india.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Check your state’s residency criteria",
        "description": "Open your state e-District portal via services.india.gov.in and confirm required continuous residency years.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Upload continuous residence evidence",
        "description": "Submit online form with ID proof, school certificates, ration card, or utility bills spanning the required period.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Download signed Domicile Certificate",
        "description": "Once verified by the Tehsildar/SDM, download the signed copy from your state portal.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Submit supporting residency documents at the local Tehsildar / Sub-Divisional Magistrate office or authorised CSC kiosk.",
    "verificationAndAppointment": "Local revenue officials verify continuous residency records before issuing the certificate.",
    "trackingProcedure": "Track using your application reference number on your state e-District portal.",
    "fees": "Varies by state — requires verification on your state e-District portal.",
    "processingTime": "Typically 7–21 working days (varies by state).",
    "renewalInformation": "Validity periods vary by state; re-apply if permanently relocating to another state.",
    "applicableStates": [
      "State-specific portal & rules"
    ],
    "ageGroup": "0_17",
    "ageLabel": "Education & Residency",
    "ageSortOrder": 8,
    "lifeStages": [
      "education",
      "higher_education",
      "employment",
      "property_ownership"
    ],
    "tags": [
      "domicile",
      "residence",
      "state",
      "civil",
      "quota"
    ],
    "faqs": [
      {
        "question": "Can a person hold domicile certificates of two states simultaneously?",
        "answer": "Generally no — domicile represents a single permanent home state."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "State-specific (verify on issued certificate)",
    "verificationStatus": "requires_verification",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-13",
    "slug": "10th-marksheet",
    "name": "10th Marksheet & Passing Certificate",
    "shortName": "10th Marksheet",
    "categoryId": {
      "_id": "cat-2",
      "name": "Education",
      "slug": "education",
      "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
      "icon": "GraduationCap",
      "sortOrder": 2
    },
    "description": "Official Class X Secondary School examination marksheet and passing certificate issued by CBSE, CISCE, or recognised State Education Boards.",
    "purpose": "Universally used proof of date of birth and minimum secondary education qualification for higher study, passports, and government jobs.",
    "benefits": [
      "Digitally issued CBSE and many State Board marksheets in DigiLocker are legally valid.",
      "Accepted as non-ECR eligibility proof for Indian passports."
    ],
    "eligibility": [
      "Students who have passed Class X examinations under a recognised central or state board."
    ],
    "requiredDocuments": [
      "Board Roll Number and passing year (for DigiLocker digital fetch)",
      "School verification / duplicate application form (if physical replacement is needed)"
    ],
    "issuingAuthority": "CBSE / CISCE / Recognised State Education Boards",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.digilocker.gov.in",
    "officialInformationUrl": "https://www.digilocker.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Sign in to DigiLocker",
        "description": "Open digilocker.gov.in and authenticate with your Aadhaar-linked mobile number.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Search your Education Board",
        "description": "Choose CBSE, CISCE, or your State Board under Education issuers and select \"Class X Marksheet\".",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Fetch and back up securely",
        "description": "Enter your roll number and passing year to pull the signed PDF. Keep a copy organised in your EKATRA vault.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Collect the original printed certificate from your school. For lost copies, submit a duplicate request to your respective regional board office.",
    "verificationAndAppointment": "Digital documents fetched directly via DigiLocker carry issuer digital signatures for instant verification.",
    "trackingProcedure": "Track duplicate certificate requests on your specific board’s official portal.",
    "fees": "Initial school issue & DigiLocker digital fetch: Free. Duplicate physical copy fees vary by board — verify with your board.",
    "processingTime": "DigiLocker fetch: Instant (for supported passing years). Duplicate board print: 2–6 weeks.",
    "renewalInformation": "Lifetime validity. Apply through your education board for corrections or duplicate prints.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "0_17",
    "ageLabel": "Age 15–16 (Class X)",
    "ageSortOrder": 3,
    "lifeStages": [
      "education",
      "turning_18",
      "higher_education"
    ],
    "tags": [
      "education",
      "marksheet",
      "cbse",
      "dob",
      "digilocker"
    ],
    "faqs": [
      {
        "question": "Is a DigiLocker Class X marksheet legally valid?",
        "answer": "Yes. Issued digital records fetched directly from the board issuer in DigiLocker are legally recognised under the IT Act."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-14",
    "slug": "12th-marksheet",
    "name": "12th Marksheet & Passing Certificate",
    "shortName": "12th Marksheet",
    "categoryId": {
      "_id": "cat-2",
      "name": "Education",
      "slug": "education",
      "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
      "icon": "GraduationCap",
      "sortOrder": 2
    },
    "description": "Official Class XII Higher Secondary examination marksheet and passing certificate issued by recognised Indian education boards.",
    "purpose": "Primary academic credential for undergraduate university admissions, scholarships, entrance exams, and recruitment eligibility.",
    "benefits": [
      "Instant verified digital copy via DigiLocker for integrated boards.",
      "Essential prerequisite for college admissions and competitive exams."
    ],
    "eligibility": [
      "Students who have completed Class XII examinations under CBSE, CISCE, NIOS, or recognised State Boards."
    ],
    "requiredDocuments": [
      "Board Roll Number and passing year (for DigiLocker fetch)",
      "School ID / application form (for physical or duplicate requests)"
    ],
    "issuingAuthority": "CBSE / CISCE / NIOS / State Education Boards",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.digilocker.gov.in",
    "officialInformationUrl": "https://www.digilocker.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Log in to DigiLocker",
        "description": "Visit digilocker.gov.in and verify your account.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Select your Board & Class XII Marksheet",
        "description": "Search your board under the Education category and enter your roll number and passing year.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Download & archive safely",
        "description": "Download the issued PDF and track alongside your 10th marksheet and migration certificate.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Collect the original hard copy from your school after results declaration, or request a duplicate from your regional education board.",
    "verificationAndAppointment": "Board-signed digital documents inside DigiLocker are verifiable directly by institutions.",
    "trackingProcedure": "Track duplicate or correction requests on your respective board’s website.",
    "fees": "DigiLocker fetch: Free. Duplicate physical copy fees vary by board.",
    "processingTime": "Instant on DigiLocker for available years; duplicate physical copies vary by board.",
    "renewalInformation": "Lifetime validity.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "0_17",
    "ageLabel": "Age 17–18 (Class XII)",
    "ageSortOrder": 4,
    "lifeStages": [
      "education",
      "higher_education"
    ],
    "tags": [
      "education",
      "marksheet",
      "12th",
      "digilocker"
    ],
    "faqs": [
      {
        "question": "Are migration certificates also on DigiLocker?",
        "answer": "Yes. CBSE and several state boards publish Class XII migration certificates directly in DigiLocker alongside marksheets."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-15",
    "slug": "degree-certificate",
    "name": "Degree Certificate",
    "shortName": "Degree Cert",
    "categoryId": {
      "_id": "cat-2",
      "name": "Education",
      "slug": "education",
      "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
      "icon": "GraduationCap",
      "sortOrder": 2
    },
    "description": "Official university-awarded diploma certifying successful completion of an undergraduate, postgraduate, or doctoral programme.",
    "purpose": "Required for corporate background verification, postgraduate admissions, government recruitment, and international credential assessment.",
    "benefits": [
      "Many Indian universities publish digital degrees to the National Academic Depository (NAD) via DigiLocker.",
      "Lifetime proof of academic specialisation and graduation."
    ],
    "eligibility": [
      "Graduates who have cleared all academic requirements of a recognised Indian university or autonomous institution."
    ],
    "requiredDocuments": [
      "Semester marksheets / provisional degree certificate",
      "University registration / enrolment number",
      "No-dues clearance from college/university library and departments"
    ],
    "issuingAuthority": "Awarding University / National Academic Depository (NAD)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.digilocker.gov.in",
    "officialInformationUrl": "https://www.digilocker.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Collect Provisional Certificate & complete no-dues",
        "description": "Obtain final semester marksheets and complete college clearance formalities.",
        "mode": "offline"
      },
      {
        "stepNumber": 2,
        "title": "Apply for University Convocation Degree",
        "description": "Submit convocation application and fee via your university’s official exam portal.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Check NAD / DigiLocker availability",
        "description": "Search your university in DigiLocker using your enrolment/APAAR ID to pull a digitally verified degree PDF.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Apply for convocation or post-convocation dispatch through your university’s examination branch or student portal.",
    "verificationAndAppointment": "Employers may verify credentials digitally via NAD/DigiLocker or through university verification requests.",
    "trackingProcedure": "Track physical degree dispatch via your university examination portal.",
    "fees": "Convocation / duplicate degree fees vary by university — verify with your university examination branch.",
    "processingTime": "Varies by university convocation schedule.",
    "renewalInformation": "Lifetime validity.",
    "applicableStates": [
      "All India (University-specific)"
    ],
    "ageGroup": "18_21",
    "ageLabel": "Age 21+ (Graduation)",
    "ageSortOrder": 14,
    "lifeStages": [
      "higher_education",
      "employment"
    ],
    "tags": [
      "education",
      "degree",
      "university",
      "nad",
      "digilocker"
    ],
    "faqs": [
      {
        "question": "Can I use a Provisional Degree Certificate until convocation?",
        "answer": "Yes. Most employers and universities accept provisional certificates temporarily until the official convocation degree is issued."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "partially_verified",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-16",
    "slug": "transfer-certificate",
    "name": "Transfer / Leaving Certificate",
    "shortName": "Transfer Cert",
    "categoryId": {
      "_id": "cat-2",
      "name": "Education",
      "slug": "education",
      "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
      "icon": "GraduationCap",
      "sortOrder": 2
    },
    "description": "Official clearance document issued by a school or college when a student formally leaves or transitions to another institution.",
    "purpose": "Required for admission into a new school, college, or university, and occasionally requested during document verification.",
    "benefits": [
      "Confirms student attendance, conduct, fee clearance, and last completed class/course."
    ],
    "eligibility": [
      "Students leaving or graduating from a recognised educational institution with no pending dues."
    ],
    "requiredDocuments": [
      "Written TC request letter or institution online form",
      "Fee / library / laboratory no-dues clearance",
      "Student ID card and latest marksheet copy"
    ],
    "issuingAuthority": "Respective School / College / Institution",
    "onlineAvailable": false,
    "officialApplicationUrl": "https://www.digilocker.gov.in",
    "officialInformationUrl": "https://services.india.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Clear institutional dues",
        "description": "Obtain sign-off from library, laboratory, hostel, and accounts departments.",
        "mode": "offline"
      },
      {
        "stepNumber": 2,
        "title": "Submit TC request form",
        "description": "Fill the school/college leaving certificate request with exact student name, roll number, and parent details.",
        "mode": "offline"
      },
      {
        "stepNumber": 3,
        "title": "Collect & scan original TC",
        "description": "Verify all dates and spellings on the stamped TC, then upload a scan to your vault before handing over the original.",
        "mode": "both"
      }
    ],
    "offlineProcedure": "Submit a formal application to the school/college office, clear pending dues, and collect the stamped original Transfer Certificate.",
    "verificationAndAppointment": "Issued directly by the institution Principal/Registrar after internal clearance.",
    "trackingProcedure": "Follow up directly with your institution’s administrative office.",
    "fees": "Typically free or nominal administrative fee set by the issuing institution — requires verification with your school/college.",
    "processingTime": "Usually 3–14 working days after no-dues clearance.",
    "renewalInformation": "Not applicable. Duplicate copies may be requested directly from the institution.",
    "applicableStates": [
      "All India (Institution-specific)"
    ],
    "ageGroup": "0_17",
    "ageLabel": "School / College Transition",
    "ageSortOrder": 5,
    "lifeStages": [
      "education",
      "higher_education",
      "employment"
    ],
    "tags": [
      "education",
      "transfer",
      "leaving",
      "school",
      "college"
    ],
    "faqs": [
      {
        "question": "Should I surrender my original TC?",
        "answer": "Many new institutions collect the original TC on admission. Always scan and store a clear copy in your personal vault before submitting."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime record",
    "verificationStatus": "requires_verification",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-17",
    "slug": "udyam-registration",
    "name": "Udyam Registration (MSME)",
    "shortName": "Udyam",
    "categoryId": {
      "_id": "cat-8",
      "name": "Business and Entrepreneurship",
      "slug": "business-and-entrepreneurship",
      "description": "MSME/Udyam classification, GST registration, and enterprise compliance documents.",
      "icon": "Building2",
      "sortOrder": 8
    },
    "description": "Official online registration issued by the Ministry of MSME certifying an enterprise as a Micro, Small, or Medium Enterprise.",
    "purpose": "Provides official MSME identity for priority bank lending, government procurement schemes, collateral-free credit, and statutory protections.",
    "benefits": [
      "Completely free, paperless, self-declaration registration with no renewal required.",
      "Access to eligible MSME subsidies, credit guarantee schemes, and GeM portal preferences."
    ],
    "eligibility": [
      "Any proprietorship, partnership, LLP, company, or cooperative meeting MSME investment and turnover classification limits."
    ],
    "requiredDocuments": [
      "Aadhaar number of proprietor / authorised partner / director",
      "PAN of the individual or enterprise",
      "GSTIN (if applicable to your business)",
      "Bank account IFSC and basic turnover/investment details"
    ],
    "issuingAuthority": "Ministry of Micro, Small and Medium Enterprises (MSME)",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://udyamregistration.gov.in",
    "officialInformationUrl": "https://udyamregistration.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Visit the official .gov.in portal only",
        "description": "Confirm the address bar reads udyamregistration.gov.in before entering any business details.",
        "mode": "online",
        "tip": "Avoid paid commercial lookalike domains."
      },
      {
        "stepNumber": 2,
        "title": "Verify Aadhaar & PAN",
        "description": "Enter proprietor/signatory Aadhaar number, complete OTP verification, and validate your organisation PAN.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Enter enterprise & NIC activity codes",
        "description": "Add business address, bank details, employee count, and primary activity codes, then submit to generate your Udyam certificate.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Assisted free filing is available through District Industries Centres (DICs) or MSME Champions single-window desks.",
    "verificationAndAppointment": "Completely online via Aadhaar OTP and automatic PAN/GST data linking.",
    "trackingProcedure": "Use \"Print/Verify\" on udyamregistration.gov.in with your Udyam Registration Number.",
    "fees": "Free of cost. Caution: only use the official .gov.in domain; third-party lookalike sites charge unnecessary fees.",
    "processingTime": "Instant e-certificate upon successful OTP verification and submission.",
    "renewalInformation": "Permanent registration number — no renewal required. Update details online if enterprise structure changes.",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "business_18_plus",
    "ageLabel": "Age 18+ (Entrepreneurs)",
    "ageSortOrder": 40,
    "lifeStages": [
      "employment",
      "business_owner"
    ],
    "tags": [
      "business",
      "msme",
      "udyam",
      "startup",
      "entrepreneur"
    ],
    "faqs": [
      {
        "question": "Does Udyam registration cost any money?",
        "answer": "No. Udyam Registration on udyamregistration.gov.in is 100% free."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Lifetime",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  },
  {
    "_id": "doc-18",
    "slug": "gst-registration",
    "name": "GST Registration (GSTIN)",
    "shortName": "GST",
    "categoryId": {
      "_id": "cat-8",
      "name": "Business and Entrepreneurship",
      "slug": "business-and-entrepreneurship",
      "description": "MSME/Udyam classification, GST registration, and enterprise compliance documents.",
      "icon": "Building2",
      "sortOrder": 8
    },
    "description": "Goods and Services Tax Identification Number (15-character tax ID) for eligible businesses supplying taxable goods or services in India.",
    "purpose": "Legally collects GST, claims Input Tax Credit (ITC), conducts interstate taxable trade, and sells on major e-commerce marketplaces.",
    "benefits": [
      "Enables compliant interstate supply and B2B invoicing.",
      "Allows eligible businesses to claim Input Tax Credit on business purchases."
    ],
    "eligibility": [
      "Businesses exceeding statutory aggregate turnover thresholds, making interstate taxable supplies, or falling under mandatory registration categories."
    ],
    "requiredDocuments": [
      "PAN of the business or proprietor",
      "Aadhaar and photograph of proprietor/promoters",
      "Proof of principal place of business (rent agreement, electricity bill, or ownership deed + NOC)",
      "Bank account proof (cancelled cheque or statement) and incorporation certificate (for companies/LLPs)"
    ],
    "issuingAuthority": "Goods and Services Tax Network (GSTN) / Central & State Tax Authorities",
    "onlineAvailable": true,
    "officialApplicationUrl": "https://www.gst.gov.in",
    "officialInformationUrl": "https://www.gst.gov.in",
    "applicationSteps": [
      {
        "stepNumber": 1,
        "title": "Generate TRN (Part A)",
        "description": "Visit gst.gov.in → Services → Registration → New Registration. Enter state, legal name, PAN, email, and mobile to receive a Temporary Reference Number.",
        "mode": "online"
      },
      {
        "stepNumber": 2,
        "title": "Complete Part B & upload proofs",
        "description": "Log in with TRN, enter promoter, business address, HSN/SAC codes, and upload place-of-business proof and bank details.",
        "mode": "online"
      },
      {
        "stepNumber": 3,
        "title": "Verify via Aadhaar/EVC & track ARN",
        "description": "Sign using EVC/DSC, complete Aadhaar authentication if prompted, and save your ARN to track approval.",
        "mode": "online"
      }
    ],
    "offlineProcedure": "Not generally filed offline; GST Seva Kendras assist applicants with online submission and biometric verification when scheduled.",
    "verificationAndAppointment": "Aadhaar authentication or scheduled biometric/document verification at a GST Suvidha Kendra (GSK) may be required.",
    "trackingProcedure": "Use your 15-digit Application Reference Number (ARN) under Services → Registration → Track Application Status on gst.gov.in.",
    "fees": "Free of government fee directly on gst.gov.in (professional CA/filing assistance fees, if chosen, are separate).",
    "processingTime": "Typically 3–7 working days (longer if officer requests clarification or site verification).",
    "renewalInformation": "Active until voluntarily cancelled or suspended; requires periodic GST return filings (GSTR-1, GSTR-3B, etc.).",
    "applicableStates": [
      "All India"
    ],
    "ageGroup": "business_18_plus",
    "ageLabel": "Age 18+ (Businesses)",
    "ageSortOrder": 41,
    "lifeStages": [
      "business_owner"
    ],
    "tags": [
      "business",
      "gst",
      "gstin",
      "tax",
      "entrepreneur"
    ],
    "faqs": [
      {
        "question": "Is there any government fee to register for GST?",
        "answer": "No. Applying for GST registration directly through gst.gov.in is free."
      }
    ],
    "hasExpiry": false,
    "typicalValidity": "Valid until cancelled (ongoing return compliance required)",
    "verificationStatus": "verified_source",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published"
  }
];

export const STATIC_GUIDES: ApplicationGuide[] = [
  {
    "_id": "guide-1",
    "documentId": {
      "_id": "doc-1",
      "slug": "aadhaar-card",
      "name": "Aadhaar Card",
      "shortName": "Aadhaar",
      "categoryId": {
        "_id": "cat-1",
        "name": "Identity and Citizenship",
        "slug": "identity-and-citizenship",
        "description": "Core national identity, address, electoral, and international travel documents.",
        "icon": "IdCard",
        "sortOrder": 1
      },
      "description": "A 12-digit unique identification number issued by UIDAI to residents of India based on biometric and demographic data.",
      "purpose": "Serves as a widely accepted proof of identity and proof of address for banking, telecom, welfare benefits, and digital services.",
      "benefits": [
        "Accepted as e-KYC proof across banks, telecom operators, and public services.",
        "Enables instant online e-PAN, DigiLocker integration, and Direct Benefit Transfer (DBT).",
        "Digital e-Aadhaar downloaded from myAadhaar carries the same validity as the physical letter."
      ],
      "eligibility": [
        "Any resident of India who has resided in India for 182 days or more in the 12 months preceding enrolment.",
        "Minors and infants may be enrolled as Baal Aadhaar linked to a parent or guardian."
      ],
      "requiredDocuments": [
        "Proof of Identity (PoI) such as Passport, PAN, or Voter ID",
        "Proof of Address (PoA) such as Passport, Utility Bill (recent), or Bank Statement",
        "Proof of Date of Birth (PoB) such as Birth Certificate or 10th Marksheet",
        "Proof of Relationship (for Head-of-Family based enrolment or minors)"
      ],
      "issuingAuthority": "Unique Identification Authority of India (UIDAI)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://myaadhaar.uidai.gov.in",
      "officialInformationUrl": "https://uidai.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Gather valid supporting documents",
          "description": "Prepare one original Proof of Identity, Proof of Address, and Proof of Date of Birth accepted on UIDAI’s latest list.",
          "mode": "offline"
        },
        {
          "stepNumber": 2,
          "title": "Book an Aadhaar Seva Kendra slot",
          "description": "Open the official UIDAI appointment portal, select your city and nearest ASK centre, and book a convenient date and time.",
          "mode": "online",
          "tip": "New enrolment is free of cost; do not pay intermediaries."
        },
        {
          "stepNumber": 3,
          "title": "Complete biometric capture & receive EID slip",
          "description": "Visit the centre with originals. Officials scan documents, capture fingerprints, iris scans, and photograph, and issue an acknowledgement slip containing your 28-digit Enrolment ID.",
          "mode": "offline"
        },
        {
          "stepNumber": 4,
          "title": "Track status and download e-Aadhaar",
          "description": "Check enrolment progress on myaadhaar.uidai.gov.in using your EID. Once generated, download your password-protected e-Aadhaar PDF.",
          "mode": "online",
          "tip": "The e-Aadhaar password is typically the first 4 letters of your name in CAPITALS followed by your birth year."
        }
      ],
      "offlineProcedure": "Book an appointment online or walk into an authorised Aadhaar Seva Kendra (ASK) or bank/post-office enrolment centre with original PoI, PoA, and PoB documents. Biometrics (fingerprints, iris, photo) are captured in person.",
      "verificationAndAppointment": "Biometric capture requires a physical visit to an Aadhaar Seva Kendra. Use the official UIDAI appointment portal to choose a time slot and avoid queues.",
      "trackingProcedure": "Visit myaadhaar.uidai.gov.in and enter your 28-digit Enrolment ID (EID) or Service Request Number (SRN) to check generation or update status.",
      "fees": "New enrolment: Free. e-Aadhaar download: Free. Demographic update: ₹75. Biometric update (regular): ₹125 (mandatory child updates at ages 5 & 15 are free). PVC card order: ₹75. Confirm latest schedule on uidai.gov.in.",
      "processingTime": "Typically 7–30 days after enrolment verification (may vary).",
      "renewalInformation": "Aadhaar does not expire, though UIDAI recommends updating supporting identity/address documents every 10 years and completing mandatory biometric updates for children at ages 5 and 15.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "0_17",
      "ageLabel": "Childhood & All Ages (0+)",
      "ageSortOrder": 2,
      "lifeStages": [
        "childhood",
        "education",
        "turning_18"
      ],
      "tags": [
        "identity",
        "uidai",
        "ekyc",
        "address",
        "biometric"
      ],
      "faqs": [
        {
          "question": "Can I apply for a brand-new Aadhaar completely online?",
          "answer": "No. Initial enrolment requires in-person biometric capture at an Aadhaar Seva Kendra. Only updates (such as address updates with valid PoA) and e-Aadhaar downloads are available online."
        },
        {
          "question": "Should I store my Aadhaar number on third-party sites?",
          "answer": "Prefer Masked Aadhaar (showing only the last 4 digits) wherever permissible, and never enter Aadhaar numbers during basic registration on independent apps like EKATRA."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime (recommended document update every 10 years)",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Aadhaar Card",
    "introduction": "Serves as a widely accepted proof of identity and proof of address for banking, telecom, welfare benefits, and digital services.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Gather valid supporting documents",
        "instructions": "Prepare one original Proof of Identity, Proof of Address, and Proof of Date of Birth accepted on UIDAI’s latest list.",
        "mode": "offline",
        "requiredItems": [
          "Original PoI",
          "Original PoA",
          "Original PoB"
        ],
        "estimatedTime": "15 min"
      },
      {
        "stepNumber": 2,
        "title": "Book an Aadhaar Seva Kendra slot",
        "instructions": "Open the official UIDAI appointment portal, select your city and nearest ASK centre, and book a convenient date and time.",
        "mode": "online",
        "importantNote": "New enrolment is free of cost; do not pay intermediaries.",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 3,
        "title": "Complete biometric capture & receive EID slip",
        "instructions": "Visit the centre with originals. Officials scan documents, capture fingerprints, iris scans, and photograph, and issue an acknowledgement slip containing your 28-digit Enrolment ID.",
        "mode": "offline",
        "estimatedTime": "20–30 min"
      },
      {
        "stepNumber": 4,
        "title": "Track status and download e-Aadhaar",
        "instructions": "Check enrolment progress on myaadhaar.uidai.gov.in using your EID. Once generated, download your password-protected e-Aadhaar PDF.",
        "mode": "online",
        "importantNote": "The e-Aadhaar password is typically the first 4 letters of your name in CAPITALS followed by your birth year.",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Book an appointment online or walk into an authorised Aadhaar Seva Kendra (ASK) or bank/post-office enrolment centre with original PoI, PoA, and PoB documents. Biometrics (fingerprints, iris, photo) are captured in person."
    ],
    "verificationDetails": "Biometric capture requires a physical visit to an Aadhaar Seva Kendra. Use the official UIDAI appointment portal to choose a time slot and avoid queues.",
    "trackingDetails": "Visit myaadhaar.uidai.gov.in and enter your 28-digit Enrolment ID (EID) or Service Request Number (SRN) to check generation or update status.",
    "renewalDetails": "Aadhaar does not expire, though UIDAI recommends updating supporting identity/address documents every 10 years and completing mandatory biometric updates for children at ages 5 and 15.",
    "officialLinks": [
      {
        "label": "myAadhaar Portal",
        "url": "https://myaadhaar.uidai.gov.in",
        "description": "Track status, download e-Aadhaar, and submit updates.",
        "isPrimary": true
      },
      {
        "label": "UIDAI Official Website",
        "url": "https://uidai.gov.in",
        "description": "Fee schedule, accepted document lists, and centre locator."
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-2",
    "documentId": {
      "_id": "doc-2",
      "slug": "pan-card",
      "name": "PAN Card",
      "shortName": "PAN",
      "categoryId": {
        "_id": "cat-3",
        "name": "Finance and Taxation",
        "slug": "finance-and-taxation",
        "description": "Taxpayer identifiers, banking KYC, and personal tax compliance records.",
        "icon": "Landmark",
        "sortOrder": 3
      },
      "description": "Permanent Account Number (10-character alphanumeric identifier) issued by the Income Tax Department of India.",
      "purpose": "Required for filing Income Tax Returns, opening full bank accounts, high-value financial transactions, mutual funds, and salaried employment onboarding.",
      "benefits": [
        "Lifetime unique taxpayer identifier unaffected by address changes.",
        "Instant paperless e-PAN available free of cost for eligible Aadhaar holders.",
        "Mandatory reference for TDS tracking, AIS/Form 26AS, and financial investments."
      ],
      "eligibility": [
        "Any Indian citizen, resident, NRI, minor (through guardian), company, or taxable entity.",
        "For Instant e-PAN: valid Aadhaar linked with an active mobile number and no existing PAN."
      ],
      "requiredDocuments": [
        "Aadhaar Card (for Instant e-PAN via OTP e-KYC)",
        "Proof of Identity, Address, and Date of Birth (for physical PAN via Protean or UTIITSL)",
        "Two passport-size photographs (if using physical submission route)"
      ],
      "issuingAuthority": "Income Tax Department (via Protean / UTIITSL)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.incometax.gov.in",
      "officialInformationUrl": "https://onlineservices.proteantech.in/paam/endUserRegisterContact.html",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Choose your application channel",
          "description": "Use incometax.gov.in for a free digital Instant e-PAN (requires Aadhaar-mobile link), or select Protean / UTIITSL for a physical PAN card.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Complete e-KYC or Form 49A details",
          "description": "Enter your name, date of birth, and address exactly matching your supporting identity proof. Verify via Aadhaar OTP.",
          "mode": "online",
          "tip": "Name mismatches between PAN and Aadhaar can block future linking and ITR filing."
        },
        {
          "stepNumber": 3,
          "title": "Pay the official fee (physical card only)",
          "description": "Instant e-PAN requires zero fee. For physical card issuance via Protean or UTIITSL, complete the online fee payment and save the acknowledgement receipt.",
          "mode": "online"
        },
        {
          "stepNumber": 4,
          "title": "Download e-PAN and track dispatch",
          "description": "Download your digitally signed e-PAN PDF once approved and track courier dispatch via the acknowledgement number.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Download Form 49A (Indian citizens), fill it in block letters, attach photographs and self-attested copies of PoI/PoA/PoB, and submit at an authorised Protean (formerly NSDL) or UTIITSL TIN-FC centre.",
      "verificationAndAppointment": "Online Aadhaar e-KYC requires no physical appointment. Non-Aadhaar paper submissions require document verification at the TIN-FC counter.",
      "trackingProcedure": "Track using the 15-digit acknowledgement number on Protean or UTIITSL portals, or log in to incometax.gov.in for Instant e-PAN status.",
      "fees": "Instant e-PAN: Free. Physical PAN Card (Indian address): approx. ₹91 + GST (around ₹107 total). Foreign address: approx. ₹862 + GST. Confirm current fee at payment screen.",
      "processingTime": "Instant e-PAN: minutes to hours. Physical PAN dispatch: typically 10–20 working days.",
      "renewalInformation": "PAN never expires. Only apply for corrections/reprint (Form CR) if your name, DOB, photo, signature, or card condition needs updating.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "18_21",
      "ageLabel": "Turning 18 (18+ years)",
      "ageSortOrder": 10,
      "lifeStages": [
        "turning_18",
        "higher_education",
        "employment",
        "business_owner"
      ],
      "tags": [
        "tax",
        "finance",
        "pan",
        "incometax",
        "banking"
      ],
      "faqs": [
        {
          "question": "Can a citizen hold two PAN cards?",
          "answer": "No. Holding more than one PAN is illegal under Section 272B of the Income Tax Act. Surrender duplicates promptly."
        },
        {
          "question": "Is Instant e-PAN valid for employment and banking?",
          "answer": "Yes. Instant e-PAN carries a digitally signed QR code and holds the same legal validity as a physical PAN card."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for PAN Card",
    "introduction": "Required for filing Income Tax Returns, opening full bank accounts, high-value financial transactions, mutual funds, and salaried employment onboarding.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Choose your application channel",
        "instructions": "Use incometax.gov.in for a free digital Instant e-PAN (requires Aadhaar-mobile link), or select Protean / UTIITSL for a physical PAN card.",
        "mode": "online",
        "estimatedTime": "2 min"
      },
      {
        "stepNumber": 2,
        "title": "Complete e-KYC or Form 49A details",
        "instructions": "Enter your name, date of birth, and address exactly matching your supporting identity proof. Verify via Aadhaar OTP.",
        "mode": "online",
        "importantNote": "Name mismatches between PAN and Aadhaar can block future linking and ITR filing.",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Pay the official fee (physical card only)",
        "instructions": "Instant e-PAN requires zero fee. For physical card issuance via Protean or UTIITSL, complete the online fee payment and save the acknowledgement receipt.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 4,
        "title": "Download e-PAN and track dispatch",
        "instructions": "Download your digitally signed e-PAN PDF once approved and track courier dispatch via the acknowledgement number.",
        "mode": "online",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Download Form 49A (Indian citizens), fill it in block letters, attach photographs and self-attested copies of PoI/PoA/PoB, and submit at an authorised Protean (formerly NSDL) or UTIITSL TIN-FC centre."
    ],
    "verificationDetails": "Online Aadhaar e-KYC requires no physical appointment. Non-Aadhaar paper submissions require document verification at the TIN-FC counter.",
    "trackingDetails": "Track using the 15-digit acknowledgement number on Protean or UTIITSL portals, or log in to incometax.gov.in for Instant e-PAN status.",
    "renewalDetails": "PAN never expires. Only apply for corrections/reprint (Form CR) if your name, DOB, photo, signature, or card condition needs updating.",
    "officialLinks": [
      {
        "label": "Income Tax e-Filing (Instant e-PAN)",
        "url": "https://www.incometax.gov.in",
        "description": "Free paperless Instant e-PAN service.",
        "isPrimary": true
      },
      {
        "label": "Protean PAN Services",
        "url": "https://onlineservices.proteantech.in/paam/endUserRegisterContact.html",
        "description": "Authorised intermediary for physical PAN and updates."
      },
      {
        "label": "UTIITSL PAN Portal",
        "url": "https://www.pan.utiitsl.com",
        "description": "Authorised intermediary for new PAN and corrections."
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-3",
    "documentId": {
      "_id": "doc-3",
      "slug": "voter-id",
      "name": "Voter ID (EPIC)",
      "shortName": "Voter ID",
      "categoryId": {
        "_id": "cat-1",
        "name": "Identity and Citizenship",
        "slug": "identity-and-citizenship",
        "description": "Core national identity, address, electoral, and international travel documents.",
        "icon": "IdCard",
        "sortOrder": 1
      },
      "description": "Electors Photo Identity Card (EPIC) issued by the Election Commission of India to eligible citizens registered on the electoral roll.",
      "purpose": "Confirms voter registration for general and state elections and serves as an official photo identity and address proof.",
      "benefits": [
        "Enables participation in Lok Sabha, Vidhan Sabha, and local body elections.",
        "Completely free registration, digital e-EPIC download, and corrections.",
        "Accepted nationwide as official government photo ID."
      ],
      "eligibility": [
        "Must be a citizen of India.",
        "Must be 18 years or older on the qualifying date (advance applications accepted for those turning 18 soon).",
        "Must be ordinarily resident in the constituency where registering."
      ],
      "requiredDocuments": [
        "Recent passport-size colour photograph",
        "Proof of Date of Birth (Birth Certificate, 10th Marksheet, Aadhaar, or Passport)",
        "Proof of Ordinary Residence (Utility bill, Aadhaar, Rent Agreement, or Bank Passbook)"
      ],
      "issuingAuthority": "Election Commission of India (ECI)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://voters.eci.gov.in",
      "officialInformationUrl": "https://voters.eci.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Create an account on Voters’ Services Portal",
          "description": "Visit voters.eci.gov.in and register using your mobile number or email.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Fill Form 6 for new electors",
          "description": "Select your State, District, and Assembly Constituency, then enter personal details, family details, and address.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Upload photograph and proofs",
          "description": "Upload a clear passport-size photo along with scanned age proof and residence proof, then submit to generate a Reference ID.",
          "mode": "online"
        },
        {
          "stepNumber": 4,
          "title": "Complete BLO verification & download e-EPIC",
          "description": "Respond to your assigned BLO for field confirmation. Once approved, download your digital e-EPIC from voters.eci.gov.in.",
          "mode": "both"
        }
      ],
      "offlineProcedure": "Submit physical Form 6 along with supporting document copies to the local Booth Level Officer (BLO) or Electoral Registration Officer (ERO).",
      "verificationAndAppointment": "A Booth Level Officer (BLO) may visit your residential address or call to confirm ordinary residence before approving electoral roll inclusion.",
      "trackingProcedure": "Sign in at voters.eci.gov.in and enter your Reference ID under \"Track Application Status\".",
      "fees": "Free of cost for Form 6 (new enrolment), Form 8 (corrections/shifting), and e-EPIC download.",
      "processingTime": "Typically 2–6 weeks depending on Booth Level Officer (BLO) verification cycles.",
      "renewalInformation": "No periodic renewal required. Use Form 8 on voters.eci.gov.in to update your address after moving or to correct spelling errors.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "18_21",
      "ageLabel": "Age 18+ years",
      "ageSortOrder": 11,
      "lifeStages": [
        "turning_18"
      ],
      "tags": [
        "identity",
        "eci",
        "voter",
        "epic",
        "election"
      ],
      "faqs": [
        {
          "question": "Can I apply before turning 18?",
          "answer": "Yes. ECI allows eligible youth aged 17+ to submit Form 6 in advance for enrolment upon the next quarterly qualifying date."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime (update constituency via Form 8 when relocating)",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Voter ID (EPIC)",
    "introduction": "Confirms voter registration for general and state elections and serves as an official photo identity and address proof.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Create an account on Voters’ Services Portal",
        "instructions": "Visit voters.eci.gov.in and register using your mobile number or email.",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Fill Form 6 for new electors",
        "instructions": "Select your State, District, and Assembly Constituency, then enter personal details, family details, and address.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Upload photograph and proofs",
        "instructions": "Upload a clear passport-size photo along with scanned age proof and residence proof, then submit to generate a Reference ID.",
        "mode": "online",
        "requiredItems": [
          "Photo",
          "Age Proof",
          "Residence Proof"
        ],
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 4,
        "title": "Complete BLO verification & download e-EPIC",
        "instructions": "Respond to your assigned BLO for field confirmation. Once approved, download your digital e-EPIC from voters.eci.gov.in.",
        "mode": "both",
        "estimatedTime": "Variable (2–6 weeks)"
      }
    ],
    "offlineSteps": [
      "Submit physical Form 6 along with supporting document copies to the local Booth Level Officer (BLO) or Electoral Registration Officer (ERO)."
    ],
    "verificationDetails": "A Booth Level Officer (BLO) may visit your residential address or call to confirm ordinary residence before approving electoral roll inclusion.",
    "trackingDetails": "Sign in at voters.eci.gov.in and enter your Reference ID under \"Track Application Status\".",
    "renewalDetails": "No periodic renewal required. Use Form 8 on voters.eci.gov.in to update your address after moving or to correct spelling errors.",
    "officialLinks": [
      {
        "label": "ECI Voters’ Services Portal",
        "url": "https://voters.eci.gov.in",
        "description": "Submit Form 6, Form 8, track status, and download e-EPIC.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-4",
    "documentId": {
      "_id": "doc-4",
      "slug": "passport",
      "name": "Passport",
      "shortName": "Passport",
      "categoryId": {
        "_id": "cat-1",
        "name": "Identity and Citizenship",
        "slug": "identity-and-citizenship",
        "description": "Core national identity, address, electoral, and international travel documents.",
        "icon": "IdCard",
        "sortOrder": 1
      },
      "description": "Official international travel document issued by the Ministry of External Affairs certifying Indian citizenship and identity.",
      "purpose": "Mandatory for international travel, visas, overseas study or work, and accepted as gold-standard identity and address proof.",
      "benefits": [
        "Enables international travel and consular protection abroad.",
        "Serves as proof of identity, address, age, and citizenship.",
        "Available under Normal and Tatkaal (expedited) schemes."
      ],
      "eligibility": [
        "Citizens of India (by birth, descent, registration, or naturalisation).",
        "Minors require parental/guardian consent and accompanying documentation."
      ],
      "requiredDocuments": [
        "Proof of Present Address (Aadhaar, Utility Bill, Bank Passbook, or Rent Agreement)",
        "Proof of Date of Birth (Birth Certificate, 10th Marksheet, or PAN)",
        "Non-ECR eligibility proof (such as 10th pass certificate, if applicable)",
        "Annexure forms if applying for minors or Tatkaal scheme"
      ],
      "issuingAuthority": "Ministry of External Affairs — Passport Seva",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.passportindia.gov.in",
      "officialInformationUrl": "https://www.passportindia.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Register on Passport Seva Portal",
          "description": "Create an account at passportindia.gov.in and select \"Apply for Fresh Passport / Re-issue of Passport\".",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Fill the online application form",
          "description": "Carefully enter personal, family, present address, and emergency contact details matching your official proofs.",
          "mode": "online",
          "tip": "Errors can delay police verification; review the preview PDF thoroughly before submitting."
        },
        {
          "stepNumber": 3,
          "title": "Pay fee and book PSK / POPSK appointment",
          "description": "Complete online payment and choose your nearest Passport Seva Kendra or Post Office PSK slot. Print the appointment receipt.",
          "mode": "online"
        },
        {
          "stepNumber": 4,
          "title": "Attend in-person verification",
          "description": "Visit the PSK on time with all original documents plus self-attested copies for biometrics and officer review.",
          "mode": "offline"
        },
        {
          "stepNumber": 5,
          "title": "Complete police verification & receive dispatch",
          "description": "Cooperate with local police address verification. Track printing and Speed Post dispatch on passportindia.gov.in.",
          "mode": "both"
        }
      ],
      "offlineProcedure": "Applications are filled online via Passport Seva, followed by a mandatory in-person appointment at a Passport Seva Kendra (PSK) or Post Office PSK (POPSK) with original documents.",
      "verificationAndAppointment": "Mandatory in-person biometrics and document verification at PSK/POPSK, followed by police verification at your residential address where applicable.",
      "trackingProcedure": "Use your 15-character File Number and Date of Birth on passportindia.gov.in under \"Track Application Status\".",
      "fees": "36-page booklet: Normal ₹1,500 | Tatkaal ₹3,500. 60-page booklet: Normal ₹2,000 | Tatkaal ₹4,000. Verify exact fee using the Passport Seva fee calculator.",
      "processingTime": "Normal: typically 2–6 weeks including police verification. Tatkaal: faster dispatch subject to eligibility.",
      "renewalInformation": "Adult passports are typically valid for 10 years; minor passports for 5 years or until age 18. Apply for re-issue up to 1 year before expiry on Passport Seva.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "18_plus",
      "ageLabel": "All Ages (Adult 18+ renewal 10 yrs)",
      "ageSortOrder": 20,
      "lifeStages": [
        "education",
        "turning_18",
        "higher_education",
        "employment"
      ],
      "tags": [
        "travel",
        "passport",
        "mea",
        "citizenship",
        "identity"
      ],
      "faqs": [
        {
          "question": "Is police verification required for every new adult passport?",
          "answer": "Yes, most new adult applications undergo either pre- or post-issuance police verification at the present residential address."
        }
      ],
      "hasExpiry": true,
      "typicalValidity": "10 years (adults) / 5 years or till age 18 (minors)",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Passport",
    "introduction": "Mandatory for international travel, visas, overseas study or work, and accepted as gold-standard identity and address proof.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Register on Passport Seva Portal",
        "instructions": "Create an account at passportindia.gov.in and select \"Apply for Fresh Passport / Re-issue of Passport\".",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 2,
        "title": "Fill the online application form",
        "instructions": "Carefully enter personal, family, present address, and emergency contact details matching your official proofs.",
        "mode": "online",
        "importantNote": "Errors can delay police verification; review the preview PDF thoroughly before submitting.",
        "estimatedTime": "15 min"
      },
      {
        "stepNumber": 3,
        "title": "Pay fee and book PSK / POPSK appointment",
        "instructions": "Complete online payment and choose your nearest Passport Seva Kendra or Post Office PSK slot. Print the appointment receipt.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 4,
        "title": "Attend in-person verification",
        "instructions": "Visit the PSK on time with all original documents plus self-attested copies for biometrics and officer review.",
        "mode": "offline",
        "requiredItems": [
          "Appointment Receipt",
          "Original Address & DOB Proofs"
        ],
        "estimatedTime": "1–2 hours"
      },
      {
        "stepNumber": 5,
        "title": "Complete police verification & receive dispatch",
        "instructions": "Cooperate with local police address verification. Track printing and Speed Post dispatch on passportindia.gov.in.",
        "mode": "both",
        "estimatedTime": "2–6 weeks"
      }
    ],
    "offlineSteps": [
      "Applications are filled online via Passport Seva, followed by a mandatory in-person appointment at a Passport Seva Kendra (PSK) or Post Office PSK (POPSK) with original documents."
    ],
    "verificationDetails": "Mandatory in-person biometrics and document verification at PSK/POPSK, followed by police verification at your residential address where applicable.",
    "trackingDetails": "Use your 15-character File Number and Date of Birth on passportindia.gov.in under \"Track Application Status\".",
    "renewalDetails": "Adult passports are typically valid for 10 years; minor passports for 5 years or until age 18. Apply for re-issue up to 1 year before expiry on Passport Seva.",
    "officialLinks": [
      {
        "label": "Passport Seva Portal",
        "url": "https://www.passportindia.gov.in",
        "description": "Official MEA portal for fresh passports, re-issue, and tracking.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-5",
    "documentId": {
      "_id": "doc-5",
      "slug": "birth-certificate",
      "name": "Birth Certificate",
      "shortName": "Birth Cert",
      "categoryId": {
        "_id": "cat-9",
        "name": "Family and Civil Registration",
        "slug": "family-and-civil-registration",
        "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
        "icon": "Users",
        "sortOrder": 9
      },
      "description": "Official legal record of a person’s birth issued under the Registration of Births and Deaths Act by the municipal or panchayat registrar.",
      "purpose": "Foundational proof of date and place of birth required for school admissions, passports, Aadhaar enrolment, and legal records.",
      "benefits": [
        "Accepted as conclusive statutory proof of birth date and parentage.",
        "Digitally downloadable for records registered on CRS or linked state portals.",
        "Lifetime validity once issued."
      ],
      "eligibility": [
        "All births occurring in India (hospital births are typically reported directly by the institution; home births by the family)."
      ],
      "requiredDocuments": [
        "Hospital birth report / discharge summary (for institutional births)",
        "Identity proof of both parents",
        "Address proof of parents",
        "Delayed registration magistrate order/affidavit (if reporting after 1 year)"
      ],
      "issuingAuthority": "Office of the Registrar General & Census Commissioner (CRS) / Local Municipal Body",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://crsorgi.gov.in",
      "officialInformationUrl": "https://crsorgi.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Confirm hospital reporting or gather birth record",
          "description": "Obtain the hospital birth summary or record date/place details for home births.",
          "mode": "offline"
        },
        {
          "stepNumber": 2,
          "title": "Register on CRS or local municipal portal",
          "description": "Access crsorgi.gov.in (or your state’s dedicated portal) to file birth details within 21 days of birth.",
          "mode": "online",
          "tip": "Delayed filings beyond 21 days attract state-specific late fees or approvals."
        },
        {
          "stepNumber": 3,
          "title": "Verify parent details & download certificate",
          "description": "Confirm spelling of child and parent names carefully before finalising, then download the signed PDF certificate.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Submit birth details and supporting documents to the local Municipal Corporation, Municipality, or Gram Panchayat Registrar of Births and Deaths.",
      "verificationAndAppointment": "Delayed registrations beyond 30 days / 1 year require supporting affidavits and executive magistrate approval depending on state law.",
      "trackingProcedure": "Track and download registered digital certificates via crsorgi.gov.in or your state municipal e-portal.",
      "fees": "Registration within 21 days is generally free. Nominal copy/late-registration fees apply per state municipal rules — verify on your local municipal or CRS portal.",
      "processingTime": "Usually 7–21 days for timely registration; longer for delayed registrations.",
      "renewalInformation": "Does not expire. Name additions or corrections follow state registrar procedures.",
      "applicableStates": [
        "All India (State-implemented via CRS/Municipal portals)"
      ],
      "ageGroup": "0_17",
      "ageLabel": "At Birth (0+ years)",
      "ageSortOrder": 1,
      "lifeStages": [
        "childhood",
        "education",
        "family"
      ],
      "tags": [
        "birth",
        "civil",
        "crs",
        "dob",
        "family"
      ],
      "faqs": [
        {
          "question": "Can older birth certificates be downloaded online?",
          "answer": "Only records digitised by your local municipality or registered on the Civil Registration System (CRS) appear online. Older records require visiting the issuing office."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "partially_verified",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Birth Certificate",
    "introduction": "Foundational proof of date and place of birth required for school admissions, passports, Aadhaar enrolment, and legal records.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Confirm hospital reporting or gather birth record",
        "instructions": "Obtain the hospital birth summary or record date/place details for home births.",
        "mode": "offline",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 2,
        "title": "Register on CRS or local municipal portal",
        "instructions": "Access crsorgi.gov.in (or your state’s dedicated portal) to file birth details within 21 days of birth.",
        "mode": "online",
        "importantNote": "Delayed filings beyond 21 days attract state-specific late fees or approvals.",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Verify parent details & download certificate",
        "instructions": "Confirm spelling of child and parent names carefully before finalising, then download the signed PDF certificate.",
        "mode": "online",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Submit birth details and supporting documents to the local Municipal Corporation, Municipality, or Gram Panchayat Registrar of Births and Deaths."
    ],
    "verificationDetails": "Delayed registrations beyond 30 days / 1 year require supporting affidavits and executive magistrate approval depending on state law.",
    "trackingDetails": "Track and download registered digital certificates via crsorgi.gov.in or your state municipal e-portal.",
    "renewalDetails": "Does not expire. Name additions or corrections follow state registrar procedures.",
    "officialLinks": [
      {
        "label": "Civil Registration System (CRS)",
        "url": "https://crsorgi.gov.in",
        "description": "Official birth & death registration portal.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-6",
    "documentId": {
      "_id": "doc-6",
      "slug": "marriage-certificate",
      "name": "Marriage Certificate",
      "shortName": "Marriage Cert",
      "categoryId": {
        "_id": "cat-9",
        "name": "Family and Civil Registration",
        "slug": "family-and-civil-registration",
        "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
        "icon": "Users",
        "sortOrder": 9
      },
      "description": "Official legal document certifying the solemnisation and registration of marriage under applicable Indian law.",
      "purpose": "Establishes legal marital status for passport spouse endorsement, visas, joint bank accounts, insurance nominations, and property/inheritance matters.",
      "benefits": [
        "Conclusive legal proof of marriage across India and foreign embassies.",
        "Required for spouse visa applications and name-change updates."
      ],
      "eligibility": [
        "Couples meeting statutory minimum age and eligibility requirements under the Hindu Marriage Act, Special Marriage Act, or relevant state registration act."
      ],
      "requiredDocuments": [
        "Identity and age proof of both spouses (Aadhaar, PAN, Passport, or 10th Marksheet)",
        "Address proof of both spouses",
        "Passport-size photographs and wedding photographs / invitation card",
        "Affidavit of marital status and witness ID proofs (typically 2–3 witnesses)"
      ],
      "issuingAuthority": "Sub-Divisional Magistrate / Marriage Registrar (State Government)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://services.india.gov.in",
      "officialInformationUrl": "https://services.india.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Locate your state’s official portal",
          "description": "Visit services.india.gov.in and search \"Marriage Certificate\" filtered by your state to find the official .gov.in portal.",
          "mode": "online",
          "tip": "Exact fees, forms, and witness counts vary by state and Act — verify before booking."
        },
        {
          "stepNumber": 2,
          "title": "Submit application & upload documents",
          "description": "Fill spouse details, marriage date, venue, and upload required ID, age, address, and wedding proof documents.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Attend Registrar appointment with witnesses",
          "description": "Appear with your spouse and witnesses carrying original ID proofs to sign the marriage register.",
          "mode": "offline"
        }
      ],
      "offlineProcedure": "Book or visit the District/Sub-Registrar Marriage Office with both spouses, witnesses, and original supporting documents.",
      "verificationAndAppointment": "Physical presence of both spouses and required witnesses is typically mandatory on the registration appointment date.",
      "trackingProcedure": "Track using the acknowledgement number on your respective state e-District portal.",
      "fees": "Varies by state and governing Act — requires verification on your state e-District or Marriage Registrar portal.",
      "processingTime": "Varies by state and statutory notice period (Special Marriage Act typically requires a 30-day notice period).",
      "renewalInformation": "Does not expire. Duplicate copies can be requested from the issuing registrar.",
      "applicableStates": [
        "State-specific portal & rules"
      ],
      "ageGroup": "21_plus",
      "ageLabel": "Legal Marriage Age (18/21+)",
      "ageSortOrder": 30,
      "lifeStages": [
        "marriage",
        "family"
      ],
      "tags": [
        "marriage",
        "civil",
        "family",
        "state"
      ],
      "faqs": [
        {
          "question": "Are fees and rules identical across Indian states?",
          "answer": "No. Registration fees, number of witnesses, and portal URLs vary by state and whether registered under the Hindu Marriage Act or Special Marriage Act."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "requires_verification",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Marriage Certificate",
    "introduction": "Establishes legal marital status for passport spouse endorsement, visas, joint bank accounts, insurance nominations, and property/inheritance matters.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Locate your state’s official portal",
        "instructions": "Visit services.india.gov.in and search \"Marriage Certificate\" filtered by your state to find the official .gov.in portal.",
        "mode": "online",
        "importantNote": "Exact fees, forms, and witness counts vary by state and Act — verify before booking.",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 2,
        "title": "Submit application & upload documents",
        "instructions": "Fill spouse details, marriage date, venue, and upload required ID, age, address, and wedding proof documents.",
        "mode": "online",
        "estimatedTime": "15 min"
      },
      {
        "stepNumber": 3,
        "title": "Attend Registrar appointment with witnesses",
        "instructions": "Appear with your spouse and witnesses carrying original ID proofs to sign the marriage register.",
        "mode": "offline",
        "estimatedTime": "1–2 hours"
      }
    ],
    "offlineSteps": [
      "Book or visit the District/Sub-Registrar Marriage Office with both spouses, witnesses, and original supporting documents."
    ],
    "verificationDetails": "Physical presence of both spouses and required witnesses is typically mandatory on the registration appointment date.",
    "trackingDetails": "Track using the acknowledgement number on your respective state e-District portal.",
    "renewalDetails": "Does not expire. Duplicate copies can be requested from the issuing registrar.",
    "officialLinks": [
      {
        "label": "National Portal of India — Services",
        "url": "https://services.india.gov.in",
        "description": "Directory of state-specific official marriage registration portals.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-7",
    "documentId": {
      "_id": "doc-7",
      "slug": "learners-licence",
      "name": "Learner's Licence",
      "shortName": "LL",
      "categoryId": {
        "_id": "cat-5",
        "name": "Transport",
        "slug": "transport",
        "description": "Learner licences, driving licences, vehicle registration, and permits.",
        "icon": "Car",
        "sortOrder": 5
      },
      "description": "Provisional driving permit issued under the Motor Vehicles Act allowing a holder to learn driving on public roads before obtaining a permanent Driving Licence.",
      "purpose": "Statutory prerequisite for applying for a permanent Driving Licence (DL) in India.",
      "benefits": [
        "Allows legal practice driving accompanied by a licensed driver with an \"L\" plate displayed.",
        "Many states support contactless Aadhaar e-KYC online LL testing."
      ],
      "eligibility": [
        "Age 16+ for gearless two-wheelers up to 50cc (with parent/guardian consent).",
        "Age 18+ for standard private motor vehicles (two-wheeler with gear / LMV)."
      ],
      "requiredDocuments": [
        "Proof of Age and Address (Aadhaar, Passport, Birth Certificate, or 10th Marksheet)",
        "Self-declaration of physical fitness (Form 1) or Medical Certificate (Form 1A if aged 40+ or commercial)",
        "Passport-size photograph and scanned signature"
      ],
      "issuingAuthority": "Ministry of Road Transport & Highways (MoRTH) / State RTO via Sarathi Parivahan",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://sarathi.parivahan.gov.in",
      "officialInformationUrl": "https://parivahan.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Select your state on Sarathi Parivahan",
          "description": "Open sarathi.parivahan.gov.in, choose your state, and select \"Apply for Learner Licence\".",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Verify via Aadhaar or upload documents",
          "description": "Enter vehicle class (e.g., MCWG, LMV), complete Form 1 self-declaration, and upload photo/signature if prompted.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Pay the application fee & take the LL test",
          "description": "Complete online payment and take the mandatory road-signs quiz (online or at your chosen RTO slot).",
          "mode": "both",
          "tip": "Study basic traffic signs before starting the timed quiz."
        }
      ],
      "offlineProcedure": "Submit Form 2 with originals at your local RTO and take the computerised road-safety test at the centre.",
      "verificationAndAppointment": "States offering Aadhaar-based contactless LL let you complete the online test from home; otherwise book an RTO test slot.",
      "trackingProcedure": "Track using your Application Number and Date of Birth under \"Application Status\" on sarathi.parivahan.gov.in.",
      "fees": "Indicative central fee: approx. ₹150–₹200 per vehicle class plus test fee (varies by state). Confirm exact amount on Sarathi Parivahan.",
      "processingTime": "Same day (contactless e-KYC test) to 1–2 weeks depending on RTO slot.",
      "renewalInformation": "Valid for 6 months. You may apply for a permanent Driving Licence after holding a Learner’s Licence for at least 30 days.",
      "applicableStates": [
        "All India (via State RTOs on Sarathi)"
      ],
      "ageGroup": "18_21",
      "ageLabel": "Age 16 (50cc) / 18+ years",
      "ageSortOrder": 12,
      "lifeStages": [
        "turning_18",
        "employment"
      ],
      "tags": [
        "transport",
        "driving",
        "rto",
        "parivahan",
        "learner"
      ],
      "faqs": [
        {
          "question": "When can I apply for a permanent Driving Licence after getting an LL?",
          "answer": "You must hold a valid Learner’s Licence for at least 30 days before applying for the permanent Driving Licence test, and before it expires at 6 months."
        }
      ],
      "hasExpiry": true,
      "typicalValidity": "6 months",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Learner's Licence",
    "introduction": "Statutory prerequisite for applying for a permanent Driving Licence (DL) in India.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Select your state on Sarathi Parivahan",
        "instructions": "Open sarathi.parivahan.gov.in, choose your state, and select \"Apply for Learner Licence\".",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Verify via Aadhaar or upload documents",
        "instructions": "Enter vehicle class (e.g., MCWG, LMV), complete Form 1 self-declaration, and upload photo/signature if prompted.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Pay the application fee & take the LL test",
        "instructions": "Complete online payment and take the mandatory road-signs quiz (online or at your chosen RTO slot).",
        "mode": "both",
        "importantNote": "Study basic traffic signs before starting the timed quiz.",
        "estimatedTime": "20 min"
      }
    ],
    "offlineSteps": [
      "Submit Form 2 with originals at your local RTO and take the computerised road-safety test at the centre."
    ],
    "verificationDetails": "States offering Aadhaar-based contactless LL let you complete the online test from home; otherwise book an RTO test slot.",
    "trackingDetails": "Track using your Application Number and Date of Birth under \"Application Status\" on sarathi.parivahan.gov.in.",
    "renewalDetails": "Valid for 6 months. You may apply for a permanent Driving Licence after holding a Learner’s Licence for at least 30 days.",
    "officialLinks": [
      {
        "label": "Sarathi Parivahan Portal",
        "url": "https://sarathi.parivahan.gov.in",
        "description": "Official MoRTH portal for LL & DL services.",
        "isPrimary": true
      },
      {
        "label": "Parivahan Sewa",
        "url": "https://parivahan.gov.in",
        "description": "Transport services hub."
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-8",
    "documentId": {
      "_id": "doc-8",
      "slug": "driving-licence",
      "name": "Driving Licence",
      "shortName": "DL",
      "categoryId": {
        "_id": "cat-5",
        "name": "Transport",
        "slug": "transport",
        "description": "Learner licences, driving licences, vehicle registration, and permits.",
        "icon": "Car",
        "sortOrder": 5
      },
      "description": "Permanent government-issued licence authorising a citizen to drive specified classes of motor vehicles across India.",
      "purpose": "Legal requirement to operate a motor vehicle on public roads and accepted nationwide as photo identity and address proof.",
      "benefits": [
        "Valid nationwide across all Indian states and union territories.",
        "Digital DL fetched in DigiLocker / mParivahan is legally equivalent to the physical card."
      ],
      "eligibility": [
        "Must hold a valid Learner’s Licence for at least 30 days (and within its 6-month validity) for the requested vehicle class."
      ],
      "requiredDocuments": [
        "Valid Learner’s Licence (LL) number",
        "Application Form 4 (generated online)",
        "Identity and Address Proof originals for RTO check",
        "Medical Certificate Form 1A (if applicable)"
      ],
      "issuingAuthority": "Ministry of Road Transport & Highways (MoRTH) / State RTO",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://sarathi.parivahan.gov.in",
      "officialInformationUrl": "https://parivahan.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Start Driving Licence application on Sarathi",
          "description": "Visit sarathi.parivahan.gov.in, choose your state, click \"Apply for Driving Licence\", and enter your Learner’s Licence number and DOB.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Pay fee & book RTO driving test slot",
          "description": "Verify pre-filled details, pay the state-specific DL fee, and reserve your practical test date at the RTO.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Pass practical driving test",
          "description": "Bring your printed receipt, valid LL, and original documents to the RTO track to complete the driving test.",
          "mode": "offline"
        },
        {
          "stepNumber": 4,
          "title": "Receive smart card & add to DigiLocker",
          "description": "Once approved, fetch your digital DL in DigiLocker/mParivahan while waiting for postal dispatch of the physical card.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Attend the practical driving skill test at your selected RTO track or accredited driving training centre with your own/arranged vehicle.",
      "verificationAndAppointment": "Mandatory in-person practical driving test and biometric/document verification at the RTO.",
      "trackingProcedure": "Track under \"Application Status\" on sarathi.parivahan.gov.in and download the digital copy via DigiLocker or mParivahan.",
      "fees": "Indicative central fee: approx. ₹300–₹500 (including smart card / test fees, varies by state). Confirm exact fee on Sarathi Parivahan.",
      "processingTime": "Typically 7–30 days after passing the practical driving test.",
      "renewalInformation": "Non-transport DLs are typically valid for 20 years or until age 40 (whichever is earlier), then renewed periodically. Apply for renewal on Sarathi Parivahan.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "18_21",
      "ageLabel": "Age 18+ years",
      "ageSortOrder": 13,
      "lifeStages": [
        "turning_18",
        "employment"
      ],
      "tags": [
        "transport",
        "driving",
        "dl",
        "rto",
        "parivahan"
      ],
      "faqs": [
        {
          "question": "Is DigiLocker Driving Licence valid during traffic checks?",
          "answer": "Yes. Digital DLs presented in DigiLocker or mParivahan are legally recognised under the Motor Vehicles Act and IT Act."
        }
      ],
      "hasExpiry": true,
      "typicalValidity": "Up to 20 years or age 40 (non-transport)",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Driving Licence",
    "introduction": "Legal requirement to operate a motor vehicle on public roads and accepted nationwide as photo identity and address proof.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Start Driving Licence application on Sarathi",
        "instructions": "Visit sarathi.parivahan.gov.in, choose your state, click \"Apply for Driving Licence\", and enter your Learner’s Licence number and DOB.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 2,
        "title": "Pay fee & book RTO driving test slot",
        "instructions": "Verify pre-filled details, pay the state-specific DL fee, and reserve your practical test date at the RTO.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 3,
        "title": "Pass practical driving test",
        "instructions": "Bring your printed receipt, valid LL, and original documents to the RTO track to complete the driving test.",
        "mode": "offline",
        "requiredItems": [
          "Valid LL",
          "Application Receipt",
          "Vehicle for test"
        ],
        "estimatedTime": "1–2 hours"
      },
      {
        "stepNumber": 4,
        "title": "Receive smart card & add to DigiLocker",
        "instructions": "Once approved, fetch your digital DL in DigiLocker/mParivahan while waiting for postal dispatch of the physical card.",
        "mode": "online",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Attend the practical driving skill test at your selected RTO track or accredited driving training centre with your own/arranged vehicle."
    ],
    "verificationDetails": "Mandatory in-person practical driving test and biometric/document verification at the RTO.",
    "trackingDetails": "Track under \"Application Status\" on sarathi.parivahan.gov.in and download the digital copy via DigiLocker or mParivahan.",
    "renewalDetails": "Non-transport DLs are typically valid for 20 years or until age 40 (whichever is earlier), then renewed periodically. Apply for renewal on Sarathi Parivahan.",
    "officialLinks": [
      {
        "label": "Sarathi Parivahan Portal",
        "url": "https://sarathi.parivahan.gov.in",
        "description": "Official portal for Driving Licence application, renewal & tracking.",
        "isPrimary": true
      },
      {
        "label": "DigiLocker",
        "url": "https://www.digilocker.gov.in",
        "description": "Store and present legally valid digital DL."
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-9",
    "documentId": {
      "_id": "doc-9",
      "slug": "ration-card",
      "name": "Ration Card",
      "shortName": "Ration Card",
      "categoryId": {
        "_id": "cat-7",
        "name": "Healthcare and Welfare",
        "slug": "healthcare-and-welfare",
        "description": "Ration cards, income certificates, community certificates, and public welfare access.",
        "icon": "HeartHandshake",
        "sortOrder": 7
      },
      "description": "Household document issued by State Governments under the National Food Security Act (NFSA) for subsidised food grains and welfare eligibility.",
      "purpose": "Provides household access to Public Distribution System (PDS) rations and functions as a recognised family/address proof.",
      "benefits": [
        "Subsidised food grains for eligible NFSA priority households.",
        "Supports One Nation One Ration Card (ONORC) portability across India.",
        "Serves as household proof for several state welfare schemes."
      ],
      "eligibility": [
        "Eligible resident households meeting state-specific NFSA income and inclusion criteria."
      ],
      "requiredDocuments": [
        "Aadhaar cards of household head and family members",
        "Proof of residence (Utility bill, Rent agreement, or Voter ID)",
        "Income certificate / family details (where required by state)",
        "Surrender certificate if previously enrolled in another state"
      ],
      "issuingAuthority": "State Food & Civil Supplies Department (coordinated via NFSA)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://nfsa.gov.in",
      "officialInformationUrl": "https://nfsa.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Find your State Food Portal",
          "description": "Visit nfsa.gov.in and navigate to the State/UT Food Portals directory to open your state’s official website.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Submit family member & income details",
          "description": "Enter head-of-family information, member details, address, and upload requested identity/residence proofs.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Complete verification & download e-Ration card",
          "description": "Cooperate with local supply office verification if contacted. Download the approved ration card via your state portal or DigiLocker.",
          "mode": "both"
        }
      ],
      "offlineProcedure": "Submit the household ration card application form at your local Taluk/Block Food & Civil Supplies Office or Common Service Centre (CSC).",
      "verificationAndAppointment": "State food officials conduct address/eligibility verification and Aadhaar seeding for listed family members.",
      "trackingProcedure": "Track status via your state Food & Civil Supplies portal linked from nfsa.gov.in.",
      "fees": "Nominal or free depending on state food department rules — verify on your state PDS portal via nfsa.gov.in.",
      "processingTime": "Typically 15–45 days after field verification (varies by state).",
      "renewalInformation": "Periodicity and e-KYC updates vary by state government notices.",
      "applicableStates": [
        "All India (State-implemented PDS portals)"
      ],
      "ageGroup": "18_plus",
      "ageLabel": "Household / Family",
      "ageSortOrder": 21,
      "lifeStages": [
        "marriage",
        "family",
        "retirement"
      ],
      "tags": [
        "welfare",
        "pds",
        "nfsa",
        "food",
        "family"
      ],
      "faqs": [
        {
          "question": "Can I use my ration card in another state after relocating?",
          "answer": "Under ONORC, eligible NFSA beneficiaries can access food entitlements from fair price shops nationwide using Aadhaar authentication."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Subject to periodic state e-KYC/revision",
      "verificationStatus": "partially_verified",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Ration Card",
    "introduction": "Provides household access to Public Distribution System (PDS) rations and functions as a recognised family/address proof.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Find your State Food Portal",
        "instructions": "Visit nfsa.gov.in and navigate to the State/UT Food Portals directory to open your state’s official website.",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Submit family member & income details",
        "instructions": "Enter head-of-family information, member details, address, and upload requested identity/residence proofs.",
        "mode": "online",
        "estimatedTime": "15 min"
      },
      {
        "stepNumber": 3,
        "title": "Complete verification & download e-Ration card",
        "instructions": "Cooperate with local supply office verification if contacted. Download the approved ration card via your state portal or DigiLocker.",
        "mode": "both",
        "estimatedTime": "2–6 weeks"
      }
    ],
    "offlineSteps": [
      "Submit the household ration card application form at your local Taluk/Block Food & Civil Supplies Office or Common Service Centre (CSC)."
    ],
    "verificationDetails": "State food officials conduct address/eligibility verification and Aadhaar seeding for listed family members.",
    "trackingDetails": "Track status via your state Food & Civil Supplies portal linked from nfsa.gov.in.",
    "renewalDetails": "Periodicity and e-KYC updates vary by state government notices.",
    "officialLinks": [
      {
        "label": "NFSA Official Portal",
        "url": "https://nfsa.gov.in",
        "description": "National portal linking all official State/UT Ration Card websites.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-10",
    "documentId": {
      "_id": "doc-10",
      "slug": "income-certificate",
      "name": "Income Certificate",
      "shortName": "Income Cert",
      "categoryId": {
        "_id": "cat-7",
        "name": "Healthcare and Welfare",
        "slug": "healthcare-and-welfare",
        "description": "Ration cards, income certificates, community certificates, and public welfare access.",
        "icon": "HeartHandshake",
        "sortOrder": 7
      },
      "description": "Official certificate issued by the District Revenue / Tehsil authority declaring a citizen or household’s annual income from all sources.",
      "purpose": "Required for income-based scholarships, fee concessions, EWS/welfare eligibility, and state subsidy applications.",
      "benefits": [
        "Unlocks scholarships, tuition waivers, and targeted government welfare benefits.",
        "Available digitally through state e-District portals and often fetchable in DigiLocker."
      ],
      "eligibility": [
        "Residents applying for schemes or education admissions that require official proof of annual family income."
      ],
      "requiredDocuments": [
        "Identity proof (Aadhaar / Voter ID) and Address proof",
        "Salary slips, ITR acknowledgement, or self-declaration income affidavit",
        "Ration card or family member list (state dependent)"
      ],
      "issuingAuthority": "State Revenue Department / Tehsildar / District Magistrate",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://services.india.gov.in",
      "officialInformationUrl": "https://services.india.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Open your state e-District portal",
          "description": "Locate your state’s official Income Certificate service via services.india.gov.in.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Upload income & residence proofs",
          "description": "Fill household annual income details and attach salary slips, ITR, or self-declaration affidavit as mandated by your state.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Track & download digitally signed certificate",
          "description": "Download the signed certificate from e-District or DigiLocker once approved by the Tehsildar/revenue officer.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Apply through your local Tehsil office, Revenue Inspector, or authorised Seva/CSC kiosk with supporting income proofs.",
      "verificationAndAppointment": "Local revenue officials verify household income details before digital signature and issuance.",
      "trackingProcedure": "Check acknowledgement status on your state’s e-District portal.",
      "fees": "Varies by state e-District portal (often nominal ₹15–₹100 or free for select categories) — requires verification on your state portal.",
      "processingTime": "Typically 7–21 working days (varies by state).",
      "renewalInformation": "Usually valid for 1 financial year (some states offer 3-year validity). Renew before applying for new scholarships or subsidies.",
      "applicableStates": [
        "State-specific portal & rules"
      ],
      "ageGroup": "0_17",
      "ageLabel": "School / Scholarship Age",
      "ageSortOrder": 6,
      "lifeStages": [
        "education",
        "higher_education",
        "family"
      ],
      "tags": [
        "welfare",
        "scholarship",
        "income",
        "revenue",
        "state"
      ],
      "faqs": [
        {
          "question": "Does an income certificate expire?",
          "answer": "Yes. Most Indian states limit validity to 1 financial year (occasionally 3 years). Always check the expiry date printed on your certificate."
        }
      ],
      "hasExpiry": true,
      "typicalValidity": "1 financial year (varies by state)",
      "verificationStatus": "partially_verified",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Income Certificate",
    "introduction": "Required for income-based scholarships, fee concessions, EWS/welfare eligibility, and state subsidy applications.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Open your state e-District portal",
        "instructions": "Locate your state’s official Income Certificate service via services.india.gov.in.",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Upload income & residence proofs",
        "instructions": "Fill household annual income details and attach salary slips, ITR, or self-declaration affidavit as mandated by your state.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Track & download digitally signed certificate",
        "instructions": "Download the signed certificate from e-District or DigiLocker once approved by the Tehsildar/revenue officer.",
        "mode": "online",
        "estimatedTime": "1–3 weeks"
      }
    ],
    "offlineSteps": [
      "Apply through your local Tehsil office, Revenue Inspector, or authorised Seva/CSC kiosk with supporting income proofs."
    ],
    "verificationDetails": "Local revenue officials verify household income details before digital signature and issuance.",
    "trackingDetails": "Check acknowledgement status on your state’s e-District portal.",
    "renewalDetails": "Usually valid for 1 financial year (some states offer 3-year validity). Renew before applying for new scholarships or subsidies.",
    "officialLinks": [
      {
        "label": "National Portal of India — Services",
        "url": "https://services.india.gov.in",
        "description": "Find your state’s official e-District Income Certificate portal.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-11",
    "documentId": {
      "_id": "doc-11",
      "slug": "community-caste-certificate",
      "name": "Community / Caste Certificate",
      "shortName": "Caste Cert",
      "categoryId": {
        "_id": "cat-7",
        "name": "Healthcare and Welfare",
        "slug": "healthcare-and-welfare",
        "description": "Ration cards, income certificates, community certificates, and public welfare access.",
        "icon": "HeartHandshake",
        "sortOrder": 7
      },
      "description": "Official revenue certificate verifying belonging to a notified SC, ST, OBC, or other eligible community category under state/central lists.",
      "purpose": "Required when claiming statutory reservation benefits in education admissions, government recruitment, and designated welfare schemes.",
      "benefits": [
        "Establishes eligibility for notified reservation quotas and fee exemptions.",
        "Digitally verifiable certificates are supported via state portals and DigiLocker."
      ],
      "eligibility": [
        "Citizens belonging to notified Scheduled Castes, Scheduled Tribes, OBCs, or state-recognised categories fulfilling residency rules."
      ],
      "requiredDocuments": [
        "Proof of identity and residence in the issuing state",
        "Parent’s or blood relative’s existing caste certificate (if available)",
        "School leaving / birth record showing community entry (state dependent)",
        "Self-declaration / affidavit as required by the revenue office"
      ],
      "issuingAuthority": "State Revenue Department / Tehsildar / Sub-Divisional Magistrate",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://services.india.gov.in",
      "officialInformationUrl": "https://services.india.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Select your state e-District service",
          "description": "Find your state’s official Community/Caste Certificate page through services.india.gov.in.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Attach lineage & residency proofs",
          "description": "Submit application with parent’s certificate, school records, identity proof, and any required affidavit.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Verification & digital download",
          "description": "Respond to any revenue inspector inquiry and download the signed certificate upon approval.",
          "mode": "both"
        }
      ],
      "offlineProcedure": "Submit physical forms and lineage proofs at your Tehsil/SDM office or authorised state Seva centre.",
      "verificationAndAppointment": "Revenue officials verify family lineage, historical records, and residency claims prior to issuance.",
      "trackingProcedure": "Track using the application number on your state e-District portal.",
      "fees": "Varies by state — requires verification on your state e-District portal.",
      "processingTime": "Typically 15–30 working days (varies by state).",
      "renewalInformation": "SC/ST certificates are generally lifetime valid; OBC Non-Creamy Layer (NCL) certificates typically require annual renewal based on income thresholds.",
      "applicableStates": [
        "State-specific portal & rules"
      ],
      "ageGroup": "0_17",
      "ageLabel": "Education & Welfare Age",
      "ageSortOrder": 7,
      "lifeStages": [
        "education",
        "higher_education",
        "employment"
      ],
      "tags": [
        "welfare",
        "caste",
        "community",
        "reservation",
        "state"
      ],
      "faqs": [
        {
          "question": "Is an OBC Non-Creamy Layer certificate different from a basic community certificate?",
          "answer": "Yes. Central and state recruitment often require a recent Non-Creamy Layer (NCL) certificate issued for the relevant financial year."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime (SC/ST); OBC-NCL typically requires annual income update",
      "verificationStatus": "requires_verification",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Community / Caste Certificate",
    "introduction": "Required when claiming statutory reservation benefits in education admissions, government recruitment, and designated welfare schemes.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Select your state e-District service",
        "instructions": "Find your state’s official Community/Caste Certificate page through services.india.gov.in.",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Attach lineage & residency proofs",
        "instructions": "Submit application with parent’s certificate, school records, identity proof, and any required affidavit.",
        "mode": "online",
        "estimatedTime": "15 min"
      },
      {
        "stepNumber": 3,
        "title": "Verification & digital download",
        "instructions": "Respond to any revenue inspector inquiry and download the signed certificate upon approval.",
        "mode": "both",
        "estimatedTime": "2–4 weeks"
      }
    ],
    "offlineSteps": [
      "Submit physical forms and lineage proofs at your Tehsil/SDM office or authorised state Seva centre."
    ],
    "verificationDetails": "Revenue officials verify family lineage, historical records, and residency claims prior to issuance.",
    "trackingDetails": "Track using the application number on your state e-District portal.",
    "renewalDetails": "SC/ST certificates are generally lifetime valid; OBC Non-Creamy Layer (NCL) certificates typically require annual renewal based on income thresholds.",
    "officialLinks": [
      {
        "label": "National Portal of India — Services",
        "url": "https://services.india.gov.in",
        "description": "Directory of official state Community/Caste Certificate portals.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-12",
    "documentId": {
      "_id": "doc-12",
      "slug": "residence-domicile-certificate",
      "name": "Residence / Domicile Certificate",
      "shortName": "Domicile",
      "categoryId": {
        "_id": "cat-9",
        "name": "Family and Civil Registration",
        "slug": "family-and-civil-registration",
        "description": "Birth, marriage, and residency certificates issued by civil and revenue authorities.",
        "icon": "Users",
        "sortOrder": 9
      },
      "description": "Official certificate confirming that a citizen is a permanent or long-term resident of a particular Indian state or union territory.",
      "purpose": "Used to establish eligibility for state-quota university seats, state government jobs, scholarships, and regional welfare schemes.",
      "benefits": [
        "Verifies state residency for educational and employment quotas.",
        "Accepted by revenue, education, and licensing authorities across the state."
      ],
      "eligibility": [
        "Citizens who have resided continuously in the state for the minimum period prescribed by state rules (often 5–15 years, or by birth/education)."
      ],
      "requiredDocuments": [
        "Identity proof (Aadhaar / Voter ID / Passport)",
        "Long-term address proof (utility bills, ration card, property deed, or rent records)",
        "School leaving / marksheets showing years studied in the state (if applicable)"
      ],
      "issuingAuthority": "State Revenue Department / Tehsildar / District Magistrate",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://services.india.gov.in",
      "officialInformationUrl": "https://services.india.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Check your state’s residency criteria",
          "description": "Open your state e-District portal via services.india.gov.in and confirm required continuous residency years.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Upload continuous residence evidence",
          "description": "Submit online form with ID proof, school certificates, ration card, or utility bills spanning the required period.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Download signed Domicile Certificate",
          "description": "Once verified by the Tehsildar/SDM, download the signed copy from your state portal.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Submit supporting residency documents at the local Tehsildar / Sub-Divisional Magistrate office or authorised CSC kiosk.",
      "verificationAndAppointment": "Local revenue officials verify continuous residency records before issuing the certificate.",
      "trackingProcedure": "Track using your application reference number on your state e-District portal.",
      "fees": "Varies by state — requires verification on your state e-District portal.",
      "processingTime": "Typically 7–21 working days (varies by state).",
      "renewalInformation": "Validity periods vary by state; re-apply if permanently relocating to another state.",
      "applicableStates": [
        "State-specific portal & rules"
      ],
      "ageGroup": "0_17",
      "ageLabel": "Education & Residency",
      "ageSortOrder": 8,
      "lifeStages": [
        "education",
        "higher_education",
        "employment",
        "property_ownership"
      ],
      "tags": [
        "domicile",
        "residence",
        "state",
        "civil",
        "quota"
      ],
      "faqs": [
        {
          "question": "Can a person hold domicile certificates of two states simultaneously?",
          "answer": "Generally no — domicile represents a single permanent home state."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "State-specific (verify on issued certificate)",
      "verificationStatus": "requires_verification",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Residence / Domicile Certificate",
    "introduction": "Used to establish eligibility for state-quota university seats, state government jobs, scholarships, and regional welfare schemes.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Check your state’s residency criteria",
        "instructions": "Open your state e-District portal via services.india.gov.in and confirm required continuous residency years.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 2,
        "title": "Upload continuous residence evidence",
        "instructions": "Submit online form with ID proof, school certificates, ration card, or utility bills spanning the required period.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Download signed Domicile Certificate",
        "instructions": "Once verified by the Tehsildar/SDM, download the signed copy from your state portal.",
        "mode": "online",
        "estimatedTime": "1–3 weeks"
      }
    ],
    "offlineSteps": [
      "Submit supporting residency documents at the local Tehsildar / Sub-Divisional Magistrate office or authorised CSC kiosk."
    ],
    "verificationDetails": "Local revenue officials verify continuous residency records before issuing the certificate.",
    "trackingDetails": "Track using your application reference number on your state e-District portal.",
    "renewalDetails": "Validity periods vary by state; re-apply if permanently relocating to another state.",
    "officialLinks": [
      {
        "label": "National Portal of India — Services",
        "url": "https://services.india.gov.in",
        "description": "Find your state’s official Domicile/Residence service.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-13",
    "documentId": {
      "_id": "doc-13",
      "slug": "10th-marksheet",
      "name": "10th Marksheet & Passing Certificate",
      "shortName": "10th Marksheet",
      "categoryId": {
        "_id": "cat-2",
        "name": "Education",
        "slug": "education",
        "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
        "icon": "GraduationCap",
        "sortOrder": 2
      },
      "description": "Official Class X Secondary School examination marksheet and passing certificate issued by CBSE, CISCE, or recognised State Education Boards.",
      "purpose": "Universally used proof of date of birth and minimum secondary education qualification for higher study, passports, and government jobs.",
      "benefits": [
        "Digitally issued CBSE and many State Board marksheets in DigiLocker are legally valid.",
        "Accepted as non-ECR eligibility proof for Indian passports."
      ],
      "eligibility": [
        "Students who have passed Class X examinations under a recognised central or state board."
      ],
      "requiredDocuments": [
        "Board Roll Number and passing year (for DigiLocker digital fetch)",
        "School verification / duplicate application form (if physical replacement is needed)"
      ],
      "issuingAuthority": "CBSE / CISCE / Recognised State Education Boards",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.digilocker.gov.in",
      "officialInformationUrl": "https://www.digilocker.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Sign in to DigiLocker",
          "description": "Open digilocker.gov.in and authenticate with your Aadhaar-linked mobile number.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Search your Education Board",
          "description": "Choose CBSE, CISCE, or your State Board under Education issuers and select \"Class X Marksheet\".",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Fetch and back up securely",
          "description": "Enter your roll number and passing year to pull the signed PDF. Keep a copy organised in your EKATRA vault.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Collect the original printed certificate from your school. For lost copies, submit a duplicate request to your respective regional board office.",
      "verificationAndAppointment": "Digital documents fetched directly via DigiLocker carry issuer digital signatures for instant verification.",
      "trackingProcedure": "Track duplicate certificate requests on your specific board’s official portal.",
      "fees": "Initial school issue & DigiLocker digital fetch: Free. Duplicate physical copy fees vary by board — verify with your board.",
      "processingTime": "DigiLocker fetch: Instant (for supported passing years). Duplicate board print: 2–6 weeks.",
      "renewalInformation": "Lifetime validity. Apply through your education board for corrections or duplicate prints.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "0_17",
      "ageLabel": "Age 15–16 (Class X)",
      "ageSortOrder": 3,
      "lifeStages": [
        "education",
        "turning_18",
        "higher_education"
      ],
      "tags": [
        "education",
        "marksheet",
        "cbse",
        "dob",
        "digilocker"
      ],
      "faqs": [
        {
          "question": "Is a DigiLocker Class X marksheet legally valid?",
          "answer": "Yes. Issued digital records fetched directly from the board issuer in DigiLocker are legally recognised under the IT Act."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for 10th Marksheet & Passing Certificate",
    "introduction": "Universally used proof of date of birth and minimum secondary education qualification for higher study, passports, and government jobs.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Sign in to DigiLocker",
        "instructions": "Open digilocker.gov.in and authenticate with your Aadhaar-linked mobile number.",
        "mode": "online",
        "estimatedTime": "3 min"
      },
      {
        "stepNumber": 2,
        "title": "Search your Education Board",
        "instructions": "Choose CBSE, CISCE, or your State Board under Education issuers and select \"Class X Marksheet\".",
        "mode": "online",
        "requiredItems": [
          "Roll Number",
          "Year of Passing"
        ],
        "estimatedTime": "2 min"
      },
      {
        "stepNumber": 3,
        "title": "Fetch and back up securely",
        "instructions": "Enter your roll number and passing year to pull the signed PDF. Keep a copy organised in your EKATRA vault.",
        "mode": "online",
        "estimatedTime": "2 min"
      }
    ],
    "offlineSteps": [
      "Collect the original printed certificate from your school. For lost copies, submit a duplicate request to your respective regional board office."
    ],
    "verificationDetails": "Digital documents fetched directly via DigiLocker carry issuer digital signatures for instant verification.",
    "trackingDetails": "Track duplicate certificate requests on your specific board’s official portal.",
    "renewalDetails": "Lifetime validity. Apply through your education board for corrections or duplicate prints.",
    "officialLinks": [
      {
        "label": "DigiLocker Official Portal",
        "url": "https://www.digilocker.gov.in",
        "description": "Fetch digitally signed board marksheets legally.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-14",
    "documentId": {
      "_id": "doc-14",
      "slug": "12th-marksheet",
      "name": "12th Marksheet & Passing Certificate",
      "shortName": "12th Marksheet",
      "categoryId": {
        "_id": "cat-2",
        "name": "Education",
        "slug": "education",
        "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
        "icon": "GraduationCap",
        "sortOrder": 2
      },
      "description": "Official Class XII Higher Secondary examination marksheet and passing certificate issued by recognised Indian education boards.",
      "purpose": "Primary academic credential for undergraduate university admissions, scholarships, entrance exams, and recruitment eligibility.",
      "benefits": [
        "Instant verified digital copy via DigiLocker for integrated boards.",
        "Essential prerequisite for college admissions and competitive exams."
      ],
      "eligibility": [
        "Students who have completed Class XII examinations under CBSE, CISCE, NIOS, or recognised State Boards."
      ],
      "requiredDocuments": [
        "Board Roll Number and passing year (for DigiLocker fetch)",
        "School ID / application form (for physical or duplicate requests)"
      ],
      "issuingAuthority": "CBSE / CISCE / NIOS / State Education Boards",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.digilocker.gov.in",
      "officialInformationUrl": "https://www.digilocker.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Log in to DigiLocker",
          "description": "Visit digilocker.gov.in and verify your account.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Select your Board & Class XII Marksheet",
          "description": "Search your board under the Education category and enter your roll number and passing year.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Download & archive safely",
          "description": "Download the issued PDF and track alongside your 10th marksheet and migration certificate.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Collect the original hard copy from your school after results declaration, or request a duplicate from your regional education board.",
      "verificationAndAppointment": "Board-signed digital documents inside DigiLocker are verifiable directly by institutions.",
      "trackingProcedure": "Track duplicate or correction requests on your respective board’s website.",
      "fees": "DigiLocker fetch: Free. Duplicate physical copy fees vary by board.",
      "processingTime": "Instant on DigiLocker for available years; duplicate physical copies vary by board.",
      "renewalInformation": "Lifetime validity.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "0_17",
      "ageLabel": "Age 17–18 (Class XII)",
      "ageSortOrder": 4,
      "lifeStages": [
        "education",
        "higher_education"
      ],
      "tags": [
        "education",
        "marksheet",
        "12th",
        "digilocker"
      ],
      "faqs": [
        {
          "question": "Are migration certificates also on DigiLocker?",
          "answer": "Yes. CBSE and several state boards publish Class XII migration certificates directly in DigiLocker alongside marksheets."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for 12th Marksheet & Passing Certificate",
    "introduction": "Primary academic credential for undergraduate university admissions, scholarships, entrance exams, and recruitment eligibility.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Log in to DigiLocker",
        "instructions": "Visit digilocker.gov.in and verify your account.",
        "mode": "online",
        "estimatedTime": "2 min"
      },
      {
        "stepNumber": 2,
        "title": "Select your Board & Class XII Marksheet",
        "instructions": "Search your board under the Education category and enter your roll number and passing year.",
        "mode": "online",
        "estimatedTime": "2 min"
      },
      {
        "stepNumber": 3,
        "title": "Download & archive safely",
        "instructions": "Download the issued PDF and track alongside your 10th marksheet and migration certificate.",
        "mode": "online",
        "estimatedTime": "2 min"
      }
    ],
    "offlineSteps": [
      "Collect the original hard copy from your school after results declaration, or request a duplicate from your regional education board."
    ],
    "verificationDetails": "Board-signed digital documents inside DigiLocker are verifiable directly by institutions.",
    "trackingDetails": "Track duplicate or correction requests on your respective board’s website.",
    "renewalDetails": "Lifetime validity.",
    "officialLinks": [
      {
        "label": "DigiLocker Official Portal",
        "url": "https://www.digilocker.gov.in",
        "description": "Access official Class XII digital marksheets & migration records.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-15",
    "documentId": {
      "_id": "doc-15",
      "slug": "degree-certificate",
      "name": "Degree Certificate",
      "shortName": "Degree Cert",
      "categoryId": {
        "_id": "cat-2",
        "name": "Education",
        "slug": "education",
        "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
        "icon": "GraduationCap",
        "sortOrder": 2
      },
      "description": "Official university-awarded diploma certifying successful completion of an undergraduate, postgraduate, or doctoral programme.",
      "purpose": "Required for corporate background verification, postgraduate admissions, government recruitment, and international credential assessment.",
      "benefits": [
        "Many Indian universities publish digital degrees to the National Academic Depository (NAD) via DigiLocker.",
        "Lifetime proof of academic specialisation and graduation."
      ],
      "eligibility": [
        "Graduates who have cleared all academic requirements of a recognised Indian university or autonomous institution."
      ],
      "requiredDocuments": [
        "Semester marksheets / provisional degree certificate",
        "University registration / enrolment number",
        "No-dues clearance from college/university library and departments"
      ],
      "issuingAuthority": "Awarding University / National Academic Depository (NAD)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.digilocker.gov.in",
      "officialInformationUrl": "https://www.digilocker.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Collect Provisional Certificate & complete no-dues",
          "description": "Obtain final semester marksheets and complete college clearance formalities.",
          "mode": "offline"
        },
        {
          "stepNumber": 2,
          "title": "Apply for University Convocation Degree",
          "description": "Submit convocation application and fee via your university’s official exam portal.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Check NAD / DigiLocker availability",
          "description": "Search your university in DigiLocker using your enrolment/APAAR ID to pull a digitally verified degree PDF.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Apply for convocation or post-convocation dispatch through your university’s examination branch or student portal.",
      "verificationAndAppointment": "Employers may verify credentials digitally via NAD/DigiLocker or through university verification requests.",
      "trackingProcedure": "Track physical degree dispatch via your university examination portal.",
      "fees": "Convocation / duplicate degree fees vary by university — verify with your university examination branch.",
      "processingTime": "Varies by university convocation schedule.",
      "renewalInformation": "Lifetime validity.",
      "applicableStates": [
        "All India (University-specific)"
      ],
      "ageGroup": "18_21",
      "ageLabel": "Age 21+ (Graduation)",
      "ageSortOrder": 14,
      "lifeStages": [
        "higher_education",
        "employment"
      ],
      "tags": [
        "education",
        "degree",
        "university",
        "nad",
        "digilocker"
      ],
      "faqs": [
        {
          "question": "Can I use a Provisional Degree Certificate until convocation?",
          "answer": "Yes. Most employers and universities accept provisional certificates temporarily until the official convocation degree is issued."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "partially_verified",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Degree Certificate",
    "introduction": "Required for corporate background verification, postgraduate admissions, government recruitment, and international credential assessment.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Collect Provisional Certificate & complete no-dues",
        "instructions": "Obtain final semester marksheets and complete college clearance formalities.",
        "mode": "offline",
        "estimatedTime": "Variable"
      },
      {
        "stepNumber": 2,
        "title": "Apply for University Convocation Degree",
        "instructions": "Submit convocation application and fee via your university’s official exam portal.",
        "mode": "online",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Check NAD / DigiLocker availability",
        "instructions": "Search your university in DigiLocker using your enrolment/APAAR ID to pull a digitally verified degree PDF.",
        "mode": "online",
        "estimatedTime": "3 min"
      }
    ],
    "offlineSteps": [
      "Apply for convocation or post-convocation dispatch through your university’s examination branch or student portal."
    ],
    "verificationDetails": "Employers may verify credentials digitally via NAD/DigiLocker or through university verification requests.",
    "trackingDetails": "Track physical degree dispatch via your university examination portal.",
    "renewalDetails": "Lifetime validity.",
    "officialLinks": [
      {
        "label": "DigiLocker / NAD",
        "url": "https://www.digilocker.gov.in",
        "description": "Retrieve digitally published university degrees.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-16",
    "documentId": {
      "_id": "doc-16",
      "slug": "transfer-certificate",
      "name": "Transfer / Leaving Certificate",
      "shortName": "Transfer Cert",
      "categoryId": {
        "_id": "cat-2",
        "name": "Education",
        "slug": "education",
        "description": "Academic marksheets, board certificates, degree records, and transfer certificates.",
        "icon": "GraduationCap",
        "sortOrder": 2
      },
      "description": "Official clearance document issued by a school or college when a student formally leaves or transitions to another institution.",
      "purpose": "Required for admission into a new school, college, or university, and occasionally requested during document verification.",
      "benefits": [
        "Confirms student attendance, conduct, fee clearance, and last completed class/course."
      ],
      "eligibility": [
        "Students leaving or graduating from a recognised educational institution with no pending dues."
      ],
      "requiredDocuments": [
        "Written TC request letter or institution online form",
        "Fee / library / laboratory no-dues clearance",
        "Student ID card and latest marksheet copy"
      ],
      "issuingAuthority": "Respective School / College / Institution",
      "onlineAvailable": false,
      "officialApplicationUrl": "https://www.digilocker.gov.in",
      "officialInformationUrl": "https://services.india.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Clear institutional dues",
          "description": "Obtain sign-off from library, laboratory, hostel, and accounts departments.",
          "mode": "offline"
        },
        {
          "stepNumber": 2,
          "title": "Submit TC request form",
          "description": "Fill the school/college leaving certificate request with exact student name, roll number, and parent details.",
          "mode": "offline"
        },
        {
          "stepNumber": 3,
          "title": "Collect & scan original TC",
          "description": "Verify all dates and spellings on the stamped TC, then upload a scan to your vault before handing over the original.",
          "mode": "both"
        }
      ],
      "offlineProcedure": "Submit a formal application to the school/college office, clear pending dues, and collect the stamped original Transfer Certificate.",
      "verificationAndAppointment": "Issued directly by the institution Principal/Registrar after internal clearance.",
      "trackingProcedure": "Follow up directly with your institution’s administrative office.",
      "fees": "Typically free or nominal administrative fee set by the issuing institution — requires verification with your school/college.",
      "processingTime": "Usually 3–14 working days after no-dues clearance.",
      "renewalInformation": "Not applicable. Duplicate copies may be requested directly from the institution.",
      "applicableStates": [
        "All India (Institution-specific)"
      ],
      "ageGroup": "0_17",
      "ageLabel": "School / College Transition",
      "ageSortOrder": 5,
      "lifeStages": [
        "education",
        "higher_education",
        "employment"
      ],
      "tags": [
        "education",
        "transfer",
        "leaving",
        "school",
        "college"
      ],
      "faqs": [
        {
          "question": "Should I surrender my original TC?",
          "answer": "Many new institutions collect the original TC on admission. Always scan and store a clear copy in your personal vault before submitting."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime record",
      "verificationStatus": "requires_verification",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Transfer / Leaving Certificate",
    "introduction": "Required for admission into a new school, college, or university, and occasionally requested during document verification.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Clear institutional dues",
        "instructions": "Obtain sign-off from library, laboratory, hostel, and accounts departments.",
        "mode": "offline",
        "estimatedTime": "1–2 days"
      },
      {
        "stepNumber": 2,
        "title": "Submit TC request form",
        "instructions": "Fill the school/college leaving certificate request with exact student name, roll number, and parent details.",
        "mode": "offline",
        "estimatedTime": "10 min"
      },
      {
        "stepNumber": 3,
        "title": "Collect & scan original TC",
        "instructions": "Verify all dates and spellings on the stamped TC, then upload a scan to your vault before handing over the original.",
        "mode": "both",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Submit a formal application to the school/college office, clear pending dues, and collect the stamped original Transfer Certificate."
    ],
    "verificationDetails": "Issued directly by the institution Principal/Registrar after internal clearance.",
    "trackingDetails": "Follow up directly with your institution’s administrative office.",
    "renewalDetails": "Not applicable. Duplicate copies may be requested directly from the institution.",
    "officialLinks": [
      {
        "label": "DigiLocker Portal",
        "url": "https://www.digilocker.gov.in",
        "description": "Check if your board/institution issues digital leaving certificates.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-17",
    "documentId": {
      "_id": "doc-17",
      "slug": "udyam-registration",
      "name": "Udyam Registration (MSME)",
      "shortName": "Udyam",
      "categoryId": {
        "_id": "cat-8",
        "name": "Business and Entrepreneurship",
        "slug": "business-and-entrepreneurship",
        "description": "MSME/Udyam classification, GST registration, and enterprise compliance documents.",
        "icon": "Building2",
        "sortOrder": 8
      },
      "description": "Official online registration issued by the Ministry of MSME certifying an enterprise as a Micro, Small, or Medium Enterprise.",
      "purpose": "Provides official MSME identity for priority bank lending, government procurement schemes, collateral-free credit, and statutory protections.",
      "benefits": [
        "Completely free, paperless, self-declaration registration with no renewal required.",
        "Access to eligible MSME subsidies, credit guarantee schemes, and GeM portal preferences."
      ],
      "eligibility": [
        "Any proprietorship, partnership, LLP, company, or cooperative meeting MSME investment and turnover classification limits."
      ],
      "requiredDocuments": [
        "Aadhaar number of proprietor / authorised partner / director",
        "PAN of the individual or enterprise",
        "GSTIN (if applicable to your business)",
        "Bank account IFSC and basic turnover/investment details"
      ],
      "issuingAuthority": "Ministry of Micro, Small and Medium Enterprises (MSME)",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://udyamregistration.gov.in",
      "officialInformationUrl": "https://udyamregistration.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Visit the official .gov.in portal only",
          "description": "Confirm the address bar reads udyamregistration.gov.in before entering any business details.",
          "mode": "online",
          "tip": "Avoid paid commercial lookalike domains."
        },
        {
          "stepNumber": 2,
          "title": "Verify Aadhaar & PAN",
          "description": "Enter proprietor/signatory Aadhaar number, complete OTP verification, and validate your organisation PAN.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Enter enterprise & NIC activity codes",
          "description": "Add business address, bank details, employee count, and primary activity codes, then submit to generate your Udyam certificate.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Assisted free filing is available through District Industries Centres (DICs) or MSME Champions single-window desks.",
      "verificationAndAppointment": "Completely online via Aadhaar OTP and automatic PAN/GST data linking.",
      "trackingProcedure": "Use \"Print/Verify\" on udyamregistration.gov.in with your Udyam Registration Number.",
      "fees": "Free of cost. Caution: only use the official .gov.in domain; third-party lookalike sites charge unnecessary fees.",
      "processingTime": "Instant e-certificate upon successful OTP verification and submission.",
      "renewalInformation": "Permanent registration number — no renewal required. Update details online if enterprise structure changes.",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "business_18_plus",
      "ageLabel": "Age 18+ (Entrepreneurs)",
      "ageSortOrder": 40,
      "lifeStages": [
        "employment",
        "business_owner"
      ],
      "tags": [
        "business",
        "msme",
        "udyam",
        "startup",
        "entrepreneur"
      ],
      "faqs": [
        {
          "question": "Does Udyam registration cost any money?",
          "answer": "No. Udyam Registration on udyamregistration.gov.in is 100% free."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Lifetime",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for Udyam Registration (MSME)",
    "introduction": "Provides official MSME identity for priority bank lending, government procurement schemes, collateral-free credit, and statutory protections.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Visit the official .gov.in portal only",
        "instructions": "Confirm the address bar reads udyamregistration.gov.in before entering any business details.",
        "mode": "online",
        "importantNote": "Avoid paid commercial lookalike domains.",
        "estimatedTime": "2 min"
      },
      {
        "stepNumber": 2,
        "title": "Verify Aadhaar & PAN",
        "instructions": "Enter proprietor/signatory Aadhaar number, complete OTP verification, and validate your organisation PAN.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 3,
        "title": "Enter enterprise & NIC activity codes",
        "instructions": "Add business address, bank details, employee count, and primary activity codes, then submit to generate your Udyam certificate.",
        "mode": "online",
        "estimatedTime": "10 min"
      }
    ],
    "offlineSteps": [
      "Assisted free filing is available through District Industries Centres (DICs) or MSME Champions single-window desks."
    ],
    "verificationDetails": "Completely online via Aadhaar OTP and automatic PAN/GST data linking.",
    "trackingDetails": "Use \"Print/Verify\" on udyamregistration.gov.in with your Udyam Registration Number.",
    "renewalDetails": "Permanent registration number — no renewal required. Update details online if enterprise structure changes.",
    "officialLinks": [
      {
        "label": "Udyam Registration Portal",
        "url": "https://udyamregistration.gov.in",
        "description": "Free official Ministry of MSME registration.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  },
  {
    "_id": "guide-18",
    "documentId": {
      "_id": "doc-18",
      "slug": "gst-registration",
      "name": "GST Registration (GSTIN)",
      "shortName": "GST",
      "categoryId": {
        "_id": "cat-8",
        "name": "Business and Entrepreneurship",
        "slug": "business-and-entrepreneurship",
        "description": "MSME/Udyam classification, GST registration, and enterprise compliance documents.",
        "icon": "Building2",
        "sortOrder": 8
      },
      "description": "Goods and Services Tax Identification Number (15-character tax ID) for eligible businesses supplying taxable goods or services in India.",
      "purpose": "Legally collects GST, claims Input Tax Credit (ITC), conducts interstate taxable trade, and sells on major e-commerce marketplaces.",
      "benefits": [
        "Enables compliant interstate supply and B2B invoicing.",
        "Allows eligible businesses to claim Input Tax Credit on business purchases."
      ],
      "eligibility": [
        "Businesses exceeding statutory aggregate turnover thresholds, making interstate taxable supplies, or falling under mandatory registration categories."
      ],
      "requiredDocuments": [
        "PAN of the business or proprietor",
        "Aadhaar and photograph of proprietor/promoters",
        "Proof of principal place of business (rent agreement, electricity bill, or ownership deed + NOC)",
        "Bank account proof (cancelled cheque or statement) and incorporation certificate (for companies/LLPs)"
      ],
      "issuingAuthority": "Goods and Services Tax Network (GSTN) / Central & State Tax Authorities",
      "onlineAvailable": true,
      "officialApplicationUrl": "https://www.gst.gov.in",
      "officialInformationUrl": "https://www.gst.gov.in",
      "applicationSteps": [
        {
          "stepNumber": 1,
          "title": "Generate TRN (Part A)",
          "description": "Visit gst.gov.in → Services → Registration → New Registration. Enter state, legal name, PAN, email, and mobile to receive a Temporary Reference Number.",
          "mode": "online"
        },
        {
          "stepNumber": 2,
          "title": "Complete Part B & upload proofs",
          "description": "Log in with TRN, enter promoter, business address, HSN/SAC codes, and upload place-of-business proof and bank details.",
          "mode": "online"
        },
        {
          "stepNumber": 3,
          "title": "Verify via Aadhaar/EVC & track ARN",
          "description": "Sign using EVC/DSC, complete Aadhaar authentication if prompted, and save your ARN to track approval.",
          "mode": "online"
        }
      ],
      "offlineProcedure": "Not generally filed offline; GST Seva Kendras assist applicants with online submission and biometric verification when scheduled.",
      "verificationAndAppointment": "Aadhaar authentication or scheduled biometric/document verification at a GST Suvidha Kendra (GSK) may be required.",
      "trackingProcedure": "Use your 15-digit Application Reference Number (ARN) under Services → Registration → Track Application Status on gst.gov.in.",
      "fees": "Free of government fee directly on gst.gov.in (professional CA/filing assistance fees, if chosen, are separate).",
      "processingTime": "Typically 3–7 working days (longer if officer requests clarification or site verification).",
      "renewalInformation": "Active until voluntarily cancelled or suspended; requires periodic GST return filings (GSTR-1, GSTR-3B, etc.).",
      "applicableStates": [
        "All India"
      ],
      "ageGroup": "business_18_plus",
      "ageLabel": "Age 18+ (Businesses)",
      "ageSortOrder": 41,
      "lifeStages": [
        "business_owner"
      ],
      "tags": [
        "business",
        "gst",
        "gstin",
        "tax",
        "entrepreneur"
      ],
      "faqs": [
        {
          "question": "Is there any government fee to register for GST?",
          "answer": "No. Applying for GST registration directly through gst.gov.in is free."
        }
      ],
      "hasExpiry": false,
      "typicalValidity": "Valid until cancelled (ongoing return compliance required)",
      "verificationStatus": "verified_source",
      "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
      "publishedStatus": "published"
    },
    "title": "How to Apply for GST Registration (GSTIN)",
    "introduction": "Legally collects GST, claims Input Tax Credit (ITC), conducts interstate taxable trade, and sells on major e-commerce marketplaces.",
    "steps": [
      {
        "stepNumber": 1,
        "title": "Generate TRN (Part A)",
        "instructions": "Visit gst.gov.in → Services → Registration → New Registration. Enter state, legal name, PAN, email, and mobile to receive a Temporary Reference Number.",
        "mode": "online",
        "estimatedTime": "5 min"
      },
      {
        "stepNumber": 2,
        "title": "Complete Part B & upload proofs",
        "instructions": "Log in with TRN, enter promoter, business address, HSN/SAC codes, and upload place-of-business proof and bank details.",
        "mode": "online",
        "requiredItems": [
          "PAN",
          "Address Proof + NOC",
          "Bank Proof"
        ],
        "estimatedTime": "20 min"
      },
      {
        "stepNumber": 3,
        "title": "Verify via Aadhaar/EVC & track ARN",
        "instructions": "Sign using EVC/DSC, complete Aadhaar authentication if prompted, and save your ARN to track approval.",
        "mode": "online",
        "estimatedTime": "5 min"
      }
    ],
    "offlineSteps": [
      "Not generally filed offline; GST Seva Kendras assist applicants with online submission and biometric verification when scheduled."
    ],
    "verificationDetails": "Aadhaar authentication or scheduled biometric/document verification at a GST Suvidha Kendra (GSK) may be required.",
    "trackingDetails": "Use your 15-digit Application Reference Number (ARN) under Services → Registration → Track Application Status on gst.gov.in.",
    "renewalDetails": "Active until voluntarily cancelled or suspended; requires periodic GST return filings (GSTR-1, GSTR-3B, etc.).",
    "officialLinks": [
      {
        "label": "Official GST Portal",
        "url": "https://www.gst.gov.in",
        "description": "Apply for GSTIN, track ARN, and file returns.",
        "isPrimary": true
      }
    ],
    "verificationNote": "Verify latest rules and fees on the official .gov.in portal.",
    "lastVerifiedAt": "2026-12-01T00:00:00.000Z",
    "publishedStatus": "published",
    "version": 1
  }
];

export function findStaticDocument(idOrSlug?: string): GovernmentDocument | undefined {
  if (!idOrSlug) return undefined;
  return STATIC_DOCUMENTS.find((d) => d.slug === idOrSlug || d._id === idOrSlug);
}

export function findStaticGuide(docIdOrSlug?: string): ApplicationGuide | undefined {
  if (!docIdOrSlug) return undefined;
  return STATIC_GUIDES.find((g) => {
    const doc = g.documentId as GovernmentDocument;
    return doc.slug === docIdOrSlug || doc._id === docIdOrSlug;
  });
}
