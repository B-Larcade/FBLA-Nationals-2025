document.addEventListener("DOMContentLoaded", function () {
  // Initialize Supabase client
  const { createClient } = supabase;
  const supabaseClient = createClient(
    "https://qrsfiwukhbabeinqpqye.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2Zpd3VraGJhYmVpbnFwcXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1NDEyODMsImV4cCI6MjA2NDExNzI4M30.5S60Z6dyjiPI0pxIkR9-s9ga4sGx2XcIqrqpshYa8aU"
  );
  console.log("Supabase client initialized:", !!supabaseClient);

  // Utility function to sanitize HTML
  function sanitizeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  console.log("DOM loaded, setting up job form...");

  const jobForm = document.getElementById("jobForm");
  const jobList = document.getElementById("jobList");

  if (!jobForm || !jobList) {
    console.error(
      "Missing elements - jobForm:",
      !!jobForm,
      "jobList:",
      !!jobList
    );
    alert("Page setup error: Missing job form or list elements.");
    return;
  }

  // Load initial jobs
  loadJobs();

  // Job submission form handler
  jobForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    console.log("Form submitted, collecting job data...");

    const jobData = {
      title: document.getElementById("title")?.value?.trim(),
      description: document.getElementById("job_description")?.value?.trim(),
      age_requirement: document
        .getElementById("age_requirement")
        ?.value?.trim(),
      job_type: document.getElementById("job_type")?.value?.trim(),
      location: document.getElementById("location")?.value?.trim(),
      salary_range: document.getElementById("salary_range")?.value?.trim(),
      education_level: document
        .getElementById("education_level")
        ?.value?.trim(),
      experience: document.getElementById("experience")?.value?.trim(),
      skills: document.getElementById("skills")?.value?.trim(),
      company_name: document.getElementById("company_name")?.value?.trim(),
      company_description: document
        .getElementById("company_description")
        ?.value?.trim(),
      company_website: document
        .getElementById("company_website")
        ?.value?.trim(),
      contact_information: document
        .getElementById("contact_information")
        ?.value?.trim(),
      application_process: document
        .getElementById("application_process")
        ?.value?.trim(),
      application_deadline: document
        .getElementById("application_deadline")
        ?.value?.trim(),
    };

    // Log form data for debugging
    console.log("Job data collected:", jobData);

    // Validate all fields
    const missingFields = Object.entries(jobData).filter(
      ([key, value]) => !value
    );
    if (missingFields.length > 0) {
      console.error(
        "Missing fields:",
        missingFields.map(([key]) => key)
      );
      alert(
        `Please fill in all fields: ${missingFields
          .map(([key]) => key)
          .join(", ")}`
      );
      return;
    }

    // Additional validation
    if (!/^https?:\/\//.test(jobData.company_website)) {
      console.error("Invalid company website:", jobData.company_website);
      alert("Please enter a valid URL starting with http:// or https://");
      return;
    }
    if (new Date(jobData.application_deadline) < new Date()) {
      console.error("Invalid deadline:", jobData.application_deadline);
      alert("Application deadline must be in the future.");
      return;
    }
    const experienceNum = parseFloat(jobData.experience);
    if (isNaN(experienceNum) || experienceNum < 0) {
      console.error("Invalid experience:", jobData.experience);
      alert("Experience must be a non-negative number.");
      return;
    }

    try {
      console.log("Submitting job to Supabase...");
      const { error } = await supabaseClient
        .from("pending_jobs")
        .insert([jobData]);

      if (error) {
        console.error("Supabase insert error:", error);
        alert(`Failed to submit job: ${error.message} (Code: ${error.code})`);
        return;
      }

      console.log("Job submitted successfully");
      alert("Job submitted for admin approval.");
      jobForm.reset();
      loadJobs(); // Manual refresh for immediate feedback
    } catch (error) {
      console.error("Unexpected error submitting job:", error);
      alert(`Failed to submit job: ${error.message}`);
    }
  });

  async function loadJobs() {
    try {
      console.log("Fetching jobs from Supabase...");
      const { data: jobs, error } = await supabaseClient
        .from("pending_jobs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase fetch error:", error);
        alert(`Failed to load jobs: ${error.message}`);
        return;
      }

      console.log("Jobs fetched:", jobs);
      jobList.innerHTML = jobs.length
        ? jobs
            .map(
              (job) => `
                      <div class="job-item" data-id="${job.id}">
                        <h3>${sanitizeHTML(job.title)}</h3>
                        <p>${sanitizeHTML(job.description)}</p>
                        <p><strong>Location:</strong> ${sanitizeHTML(
                          job.location
                        )}</p>
                        <p><strong>Salary:</strong> ${sanitizeHTML(
                          job.salary_range
                        )}</p>
                        <button>View Details</button>
                      </div>
                    `
            )
            .join("")
        : "<p>No jobs available.</p>";
    } catch (error) {
      console.error("Error loading jobs:", error);
      alert(`Failed to load jobs: ${error.message}`);
    }
  }
});
