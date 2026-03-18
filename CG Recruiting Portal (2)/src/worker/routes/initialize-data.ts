import { Hono } from "hono";
import { JSONStorage } from "../utils/json-storage";

const app = new Hono<{ Bindings: Env }>();

// Initialize all data structures with sample data
app.post("/initialize-data", async (c) => {
  try {
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    // Employment Applications
    const applications = [
      {
        first_name: "Sarah",
        last_name: "Johnson",
        maiden_name: "Smith",
        aliases: null,
        cell_phone: "555-0101",
        home_phone: "555-0102",
        birth_date: "1985-06-15",
        email: "sarah.johnson@email.com",
        referral_source: "Indeed",
        current_address_1: "123 Main St",
        current_address_2: "Apt 4B",
        current_city: "Charleston",
        current_state: "SC",
        current_zip: "29401",
        previous_address_1: "456 Oak Ave",
        previous_address_2: null,
        previous_city: "Columbia",
        previous_state: "SC",
        previous_zip: "29201",
        lived_in_sc_12_months: true,
        lived_in_ny: false,
        owns_vehicle: true,
        emergency_first_name: "John",
        emergency_last_name: "Johnson",
        emergency_phone: "555-0103",
        emergency_relationship: "Spouse",
        resume_url: null,
        years_experience: "5",
        last_year_school: "2015",
        certification_license: "CNA",
        cert_active: true,
        cert_state: "SC",
        special_training: "Dementia care, wound care",
        skill_ambulation: true,
        skill_bed_bath: true,
        skill_shower: true,
        skill_tub_bath: true,
        skill_dressing: true,
        skill_incontinence_cleaning: true,
        skill_change_adult_briefs: true,
        skill_feeding: true,
        skill_catheter_care: false,
        skill_medication_reminders: true,
        skill_oral_hygiene: true,
        skill_dentures: true,
        skill_oxygen: false,
        skill_repositioning: true,
        skill_bed_bound: false,
        skill_toileting: true,
        skill_transferring: true,
        skill_gate_belt: true,
        skill_hoyer_lift: false,
        skill_transfer_board: false,
        skill_diabetes: true,
        skill_stroke: true,
        skill_chf: false,
        skill_parkinsons: false,
        skill_end_of_life: false,
        skill_vital_signs: true,
        skill_fall_precautions: true,
        caregiver_category: "CNA",
        do_not_work_with: null,
        light_housekeeping_ok: true,
        negative_tb_test: true,
        accommodation_needed: null,
        last_company: "Sunset Care Home",
        last_position: "Certified Nursing Assistant",
        last_start_date: "2020-01-15",
        last_end_date: "2024-12-01",
        last_starting_pay: "$15.00",
        last_ending_pay: "$18.50",
        last_supervisor_name: "Mary Williams",
        last_supervisor_phone: "555-0201",
        last_supervisor_email: "mary@sunsetcare.com",
        last_job_duties: "Provided direct patient care, assisted with ADLs, monitored vital signs",
        last_leave_reason: "Seeking better opportunities",
        prev_company: "Home Health Partners",
        prev_position: "Home Health Aide",
        prev_start_date: "2018-03-01",
        prev_end_date: "2019-12-31",
        prev_starting_pay: "$13.00",
        prev_ending_pay: "$15.00",
        prev_supervisor_name: "Tom Anderson",
        prev_supervisor_phone: "555-0202",
        prev_supervisor_email: "tom@hhpartners.com",
        prev_job_duties: "In-home patient care, meal preparation, medication reminders",
        prev_leave_reason: "Career advancement",
        is_us_citizen: true,
        has_criminal_record: false,
        criminal_explanation: null,
        ssn: "***-**-1234",
        gender: "Female",
        ethnicity: "Caucasian",
        desired_hourly_pay: "$20.00",
        ideal_hours_per_week: "40",
        desired_start_date: "2025-02-01",
        days_or_nights: "Days",
        available_weekends: true,
        full_or_part_time: "Full-time",
        true_availability: "Monday-Friday 7am-3pm, weekends as needed",
        looking_for_in_team: "Supportive environment with opportunities for growth",
        application_mode: "traditional",
        is_submitted: true,
        submitted_at: "2025-01-10T14:30:00Z"
      },
      {
        first_name: "Michael",
        last_name: "Chen",
        maiden_name: null,
        aliases: "Mike",
        cell_phone: "555-0104",
        home_phone: null,
        birth_date: "1992-03-22",
        email: "michael.chen@email.com",
        referral_source: "Employee referral",
        current_address_1: "789 Elm Street",
        current_address_2: null,
        current_city: "Mount Pleasant",
        current_state: "SC",
        current_zip: "29464",
        previous_address_1: null,
        previous_address_2: null,
        previous_city: null,
        previous_state: null,
        previous_zip: null,
        lived_in_sc_12_months: true,
        lived_in_ny: false,
        owns_vehicle: true,
        emergency_first_name: "Lisa",
        emergency_last_name: "Chen",
        emergency_phone: "555-0105",
        emergency_relationship: "Sister",
        resume_url: null,
        years_experience: "3",
        last_year_school: "2020",
        certification_license: "HHA",
        cert_active: true,
        cert_state: "SC",
        special_training: "CPR, First Aid",
        skill_ambulation: true,
        skill_bed_bath: false,
        skill_shower: true,
        skill_tub_bath: false,
        skill_dressing: true,
        skill_incontinence_cleaning: false,
        skill_change_adult_briefs: false,
        skill_feeding: true,
        skill_catheter_care: false,
        skill_medication_reminders: true,
        skill_oral_hygiene: true,
        skill_dentures: false,
        skill_oxygen: false,
        skill_repositioning: true,
        skill_bed_bound: false,
        skill_toileting: true,
        skill_transferring: true,
        skill_gate_belt: false,
        skill_hoyer_lift: false,
        skill_transfer_board: false,
        skill_diabetes: false,
        skill_stroke: false,
        skill_chf: false,
        skill_parkinsons: false,
        skill_end_of_life: false,
        skill_vital_signs: false,
        skill_fall_precautions: true,
        caregiver_category: "HHA",
        do_not_work_with: null,
        light_housekeeping_ok: true,
        negative_tb_test: true,
        accommodation_needed: null,
        last_company: "Compassionate Care Services",
        last_position: "Home Health Aide",
        last_start_date: "2021-06-01",
        last_end_date: null,
        last_starting_pay: "$16.00",
        last_ending_pay: "$17.50",
        last_supervisor_name: "Jennifer Davis",
        last_supervisor_phone: "555-0203",
        last_supervisor_email: "jennifer@compassionatecare.com",
        last_job_duties: "Companionship, light housekeeping, meal preparation, transportation",
        last_leave_reason: "Current employer",
        prev_company: null,
        prev_position: null,
        prev_start_date: null,
        prev_end_date: null,
        prev_starting_pay: null,
        prev_ending_pay: null,
        prev_supervisor_name: null,
        prev_supervisor_phone: null,
        prev_supervisor_email: null,
        prev_job_duties: null,
        prev_leave_reason: null,
        is_us_citizen: true,
        has_criminal_record: false,
        criminal_explanation: null,
        ssn: "***-**-5678",
        gender: "Male",
        ethnicity: "Asian",
        desired_hourly_pay: "$18.00",
        ideal_hours_per_week: "30",
        desired_start_date: "2025-02-15",
        days_or_nights: "Flexible",
        available_weekends: true,
        full_or_part_time: "Part-time",
        true_availability: "Afternoons and evenings, weekends available",
        looking_for_in_team: "Collaborative team with good communication",
        application_mode: "video_interview",
        is_submitted: true,
        submitted_at: "2025-01-12T09:15:00Z"
      }
    ];
    
    for (const app of applications) {
      await storage.create("employment_applications", app);
    }
    
    // Caregivers
    const caregivers = [
      {
        first_name: "Emily",
        last_name: "Rodriguez",
        maiden_name: "Martinez",
        email: "emily.rodriguez@email.com",
        cell_phone: "555-0106",
        home_phone: "555-0107",
        birth_date: "1988-09-10",
        gender: "Female",
        ethnicity: "Hispanic",
        ssn: "***-**-9012",
        is_us_citizen: 1,
        referral_source: "Indeed",
        status: "active"
      },
      {
        first_name: "David",
        last_name: "Thompson",
        maiden_name: null,
        email: "david.thompson@email.com",
        cell_phone: "555-0108",
        home_phone: null,
        birth_date: "1995-11-25",
        gender: "Male",
        ethnicity: "African American",
        ssn: "***-**-3456",
        is_us_citizen: 1,
        referral_source: "Employee referral",
        status: "active"
      },
      {
        first_name: "Jennifer",
        last_name: "Lee",
        maiden_name: null,
        email: "jennifer.lee@email.com",
        cell_phone: "555-0109",
        home_phone: "555-0110",
        birth_date: "1990-04-18",
        gender: "Female",
        ethnicity: "Asian",
        ssn: "***-**-7890",
        is_us_citizen: 1,
        referral_source: "LinkedIn",
        status: "on_leave"
      }
    ];
    
    for (const caregiver of caregivers) {
      await storage.create("caregivers", caregiver);
    }
    
    // Caregiver Addresses
    const caregiverAddresses = [
      {
        caregiver_id: 1,
        address_type: "current",
        address_1: "234 Pine Street",
        address_2: null,
        city: "Charleston",
        state: "SC",
        zip_code: "29403",
        is_current: 1,
        lived_here_12_months: 1,
        lived_in_ny: 0
      },
      {
        caregiver_id: 2,
        address_type: "current",
        address_1: "567 Maple Drive",
        address_2: "Unit 12",
        city: "North Charleston",
        state: "SC",
        zip_code: "29405",
        is_current: 1,
        lived_here_12_months: 1,
        lived_in_ny: 0
      },
      {
        caregiver_id: 3,
        address_type: "current",
        address_1: "890 Cedar Lane",
        address_2: null,
        city: "Summerville",
        state: "SC",
        zip_code: "29483",
        is_current: 1,
        lived_here_12_months: 0,
        lived_in_ny: 1
      }
    ];
    
    for (const address of caregiverAddresses) {
      await storage.create("caregiver_addresses", address);
    }
    
    // Caregiver Emergency Contacts
    const emergencyContacts = [
      {
        caregiver_id: 1,
        first_name: "Carlos",
        last_name: "Rodriguez",
        phone: "555-0111",
        relationship: "Spouse",
        is_primary: 1
      },
      {
        caregiver_id: 2,
        first_name: "Susan",
        last_name: "Thompson",
        phone: "555-0112",
        relationship: "Mother",
        is_primary: 1
      },
      {
        caregiver_id: 3,
        first_name: "Robert",
        last_name: "Lee",
        phone: "555-0113",
        relationship: "Brother",
        is_primary: 1
      }
    ];
    
    for (const contact of emergencyContacts) {
      await storage.create("caregiver_emergency_contacts", contact);
    }
    
    // Caregiver Skills
    const skills = [
      {
        caregiver_id: 1,
        skill_category: "ADL",
        skill_name: "Bathing",
        proficiency_level: "Expert",
        years_experience: 6
      },
      {
        caregiver_id: 1,
        skill_category: "Medical",
        skill_name: "Vital Signs",
        proficiency_level: "Advanced",
        years_experience: 6
      },
      {
        caregiver_id: 2,
        skill_category: "ADL",
        skill_name: "Meal Preparation",
        proficiency_level: "Intermediate",
        years_experience: 3
      },
      {
        caregiver_id: 2,
        skill_category: "Mobility",
        skill_name: "Transfer Assistance",
        proficiency_level: "Advanced",
        years_experience: 3
      },
      {
        caregiver_id: 3,
        skill_category: "Specialized",
        skill_name: "Dementia Care",
        proficiency_level: "Expert",
        years_experience: 5
      }
    ];
    
    for (const skill of skills) {
      await storage.create("caregiver_skills", skill);
    }
    
    // Caregiver Certifications
    const certifications = [
      {
        caregiver_id: 1,
        certification_type: "CNA",
        certification_name: "Certified Nursing Assistant",
        license_number: "CNA-SC-12345",
        state: "SC",
        is_active: 1,
        issue_date: "2018-06-01",
        expiration_date: "2026-06-01",
        file_url: null
      },
      {
        caregiver_id: 1,
        certification_type: "CPR",
        certification_name: "CPR/First Aid",
        license_number: null,
        state: "SC",
        is_active: 1,
        issue_date: "2024-03-15",
        expiration_date: "2026-03-15",
        file_url: null
      },
      {
        caregiver_id: 2,
        certification_type: "HHA",
        certification_name: "Home Health Aide",
        license_number: "HHA-SC-67890",
        state: "SC",
        is_active: 1,
        issue_date: "2021-05-20",
        expiration_date: "2025-05-20",
        file_url: null
      },
      {
        caregiver_id: 3,
        certification_type: "CNA",
        certification_name: "Certified Nursing Assistant",
        license_number: "CNA-SC-54321",
        state: "SC",
        is_active: 1,
        issue_date: "2019-08-10",
        expiration_date: "2027-08-10",
        file_url: null
      }
    ];
    
    for (const cert of certifications) {
      await storage.create("caregiver_certifications", cert);
    }
    
    // Clients
    const clients = [
      {
        first_name: "Margaret",
        last_name: "Wilson",
        preferred_name: "Maggie",
        email: "margaret.wilson@email.com",
        phone: "555-0114",
        birth_date: "1945-07-12",
        gender: "Female",
        status: "active"
      },
      {
        first_name: "Robert",
        last_name: "Anderson",
        preferred_name: "Bob",
        email: null,
        phone: "555-0115",
        birth_date: "1938-02-28",
        gender: "Male",
        status: "active"
      },
      {
        first_name: "Dorothy",
        last_name: "Miller",
        preferred_name: "Dot",
        email: "dorothy.miller@email.com",
        phone: "555-0116",
        birth_date: "1950-11-05",
        gender: "Female",
        status: "inquiry"
      }
    ];
    
    for (const client of clients) {
      await storage.create("clients", client);
    }
    
    // Client Addresses
    const clientAddresses = [
      {
        client_id: 1,
        address_1: "1234 Retirement Lane",
        address_2: null,
        city: "Charleston",
        state: "SC",
        zip_code: "29407",
        is_current: 1
      },
      {
        client_id: 2,
        address_1: "5678 Senior Circle",
        address_2: "Apt 301",
        city: "Mount Pleasant",
        state: "SC",
        zip_code: "29466",
        is_current: 1
      },
      {
        client_id: 3,
        address_1: "9012 Golden Years Blvd",
        address_2: null,
        city: "Summerville",
        state: "SC",
        zip_code: "29485",
        is_current: 1
      }
    ];
    
    for (const address of clientAddresses) {
      await storage.create("client_addresses", address);
    }
    
    // Client Contacts
    const clientContacts = [
      {
        client_id: 1,
        contact_type: "family",
        first_name: "Sarah",
        last_name: "Wilson",
        relationship: "Daughter",
        phone: "555-0117",
        email: "sarah.wilson@email.com",
        is_primary: 1,
        can_authorize_services: 1
      },
      {
        client_id: 2,
        contact_type: "family",
        first_name: "James",
        last_name: "Anderson",
        relationship: "Son",
        phone: "555-0118",
        email: "james.anderson@email.com",
        is_primary: 1,
        can_authorize_services: 1
      },
      {
        client_id: 3,
        contact_type: "family",
        first_name: "Rebecca",
        last_name: "Miller",
        relationship: "Daughter",
        phone: "555-0119",
        email: "rebecca.miller@email.com",
        is_primary: 1,
        can_authorize_services: 1
      }
    ];
    
    for (const contact of clientContacts) {
      await storage.create("client_contacts", contact);
    }
    
    // Client Care Needs
    const careNeeds = [
      {
        client_id: 1,
        care_type: "personal_care",
        care_description: "Assistance with bathing, dressing, and medication reminders",
        frequency_per_week: 5,
        hours_per_visit: 3,
        preferred_days: "Monday, Tuesday, Wednesday, Thursday, Friday",
        preferred_time: "Morning (8am-11am)",
        special_instructions: "Client prefers female caregivers. Needs help with walker."
      },
      {
        client_id: 2,
        care_type: "companionship",
        care_description: "Companionship, meal preparation, and light housekeeping",
        frequency_per_week: 7,
        hours_per_visit: 4,
        preferred_days: "All days",
        preferred_time: "Afternoon (12pm-4pm)",
        special_instructions: "Client enjoys card games and conversation. Hard of hearing."
      }
    ];
    
    for (const need of careNeeds) {
      await storage.create("client_care_needs", need);
    }
    
    // Client Medical Info
    const medicalInfo = [
      {
        client_id: 1,
        diagnosis: "Arthritis, Hypertension",
        medications: "Lisinopril 10mg daily, Ibuprofen 400mg as needed",
        allergies: "Penicillin",
        mobility_level: "Walker",
        cognitive_level: "Alert and oriented",
        special_needs: "Needs assistance with stairs",
        physician_name: "Dr. Susan Parker",
        physician_phone: "555-0301"
      },
      {
        client_id: 2,
        diagnosis: "Dementia (early stage), Diabetes Type 2",
        medications: "Metformin 500mg twice daily, Donepezil 10mg daily",
        allergies: "None known",
        mobility_level: "Independent with supervision",
        cognitive_level: "Mild cognitive impairment",
        special_needs: "Requires diabetes monitoring",
        physician_name: "Dr. Michael Chen",
        physician_phone: "555-0302"
      }
    ];
    
    for (const info of medicalInfo) {
      await storage.create("client_medical_info", info);
    }
    
    // Client Notes
    const notes = [
      {
        client_id: 1,
        note_category: "care_plan",
        note_text: "Client responded well to new caregiver. Daughter reports improvement in mood.",
        created_by: "Admin"
      },
      {
        client_id: 1,
        note_category: "incident",
        note_text: "Client had minor fall in bathroom. No injuries. Family notified. Incident report filed.",
        created_by: "Emily Rodriguez"
      },
      {
        client_id: 2,
        note_category: "general",
        note_text: "Family requested schedule change for next week due to doctor appointment.",
        created_by: "Admin"
      }
    ];
    
    for (const note of notes) {
      await storage.create("client_notes", note);
    }

    return c.json({
      success: true,
      message: "Sample data initialized successfully",
      summary: {
        applications: applications.length,
        caregivers: caregivers.length,
        caregiver_addresses: caregiverAddresses.length,
        caregiver_emergency_contacts: emergencyContacts.length,
        caregiver_skills: skills.length,
        caregiver_certifications: certifications.length,
        clients: clients.length,
        client_addresses: clientAddresses.length,
        client_contacts: clientContacts.length,
        client_care_needs: careNeeds.length,
        client_medical_info: medicalInfo.length,
        client_notes: notes.length
      }
    });
  } catch (error: any) {
    console.error("Error initializing data:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Clear all data
app.delete("/initialize-data", async (c) => {
  try {
    const collections = [
      "employment_applications",
      "caregivers",
      "caregiver_addresses",
      "caregiver_emergency_contacts",
      "caregiver_skills",
      "caregiver_certifications",
      "caregiver_documents",
      "caregiver_training",
      "caregiver_employment_history",
      "clients",
      "client_addresses",
      "client_contacts",
      "client_care_needs",
      "client_medical_info",
      "client_notes"
    ];
    
    for (const collection of collections) {
      await c.env.R2_BUCKET.delete(`json-storage/${collection}.json`);
    }
    
    return c.json({
      success: true,
      message: "All data cleared successfully"
    });
  } catch (error: any) {
    console.error("Error clearing data:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
