const { createClient } = supabase;

// Initialize Supabase client
const supabaseClient = createClient(
  "https://qrsfiwukhbabeinqpqye.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2Zpd3VraGJhYmVpbnFwcXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1NDEyODMsImV4cCI6MjA2NDExNzI4M30.5S60Z6dyjiPI0pxIkR9-s9ga4sGx2XcIqrqpshYa8aU"
);

// Utility function to sanitize HTML
function sanitizeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", async function () {
  try {
    const adminJobList = document.getElementById("adminJobList");
    const acceptedJobList = document.getElementById("acceptedJobList");

    if (!adminJobList || !acceptedJobList) {
      console.error(
        "Error: adminJobList or acceptedJobList element not found."
      );
      alert("Page setup error: Missing job list elements.");
      return;
    }

    // Load initial data
    await Promise.all([loadPendingJobs(), loadAcceptedJobs()]);

    // Set up real-time subscriptions
    const pendingChannel = supabaseClient
      .channel("pending_jobs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pending_jobs" },
        (payload) => {
          console.log("Pending jobs changed:", payload);
          loadPendingJobs();
        }
      )
      .subscribe();

    const acceptedChannel = supabaseClient
      .channel("accepted_jobs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "accepted_jobs" },
        (payload) => {
          console.log("Accepted jobs changed:", payload);
          loadAcceptedJobs();
        }
      )
      .subscribe();

    async function loadPendingJobs() {
      try {
        console.log("Fetching pending jobs from Supabase...");
        const { data: jobs, error } = await supabaseClient
          .from("pending_jobs")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        adminJobList.innerHTML =
          jobs.length === 0 ? "<p>No pending jobs for approval.</p>" : "";
        jobs.forEach((job) => displayPendingJob(job));
      } catch (error) {
        console.error("Error loading pending jobs:", error);
        alert(`Failed to load pending jobs: ${error.message}`);
      }
    }

    function displayPendingJob(job) {
      if (document.querySelector(`[data-id="${job.id}"]`)) return;

      const jobItem = document.createElement("div");
      jobItem.classList.add("job-item");
      jobItem.setAttribute("data-id", job.id);
      jobItem.innerHTML = `
            <h2>${sanitizeHTML(job.title)}</h2>
            <p><strong>Description:</strong> ${sanitizeHTML(
              job.description
            )}</p>
            <p><strong>Age Requirement:</strong> ${sanitizeHTML(
              job.age_requirement || "N/A"
            )}</p>
            <p><strong>Job Type:</strong> ${sanitizeHTML(
              job.job_type || "N/A"
            )}</p>
            <p><strong>Location:</strong> ${sanitizeHTML(
              job.location || "N/A"
            )}</p>
            <p><strong>Pay:</strong> ${sanitizeHTML(
              job.salary_range || "N/A"
            )}</p>
            <p><strong>Education Level:</strong> ${sanitizeHTML(
              job.education_level || "N/A"
            )}</p>
            <p><strong>Experience:</strong> ${sanitizeHTML(
              job.experience || "N/A"
            )}</p>
            <p><strong>Skills:</strong> ${sanitizeHTML(job.skills || "N/A")}</p>
            <p><strong>Company Name:</strong> ${sanitizeHTML(
              job.company_name || "N/A"
            )}</p>
            <p><strong>Company Description:</strong> ${sanitizeHTML(
              job.company_description || "N/A"
            )}</p>
            <p><strong>Company Website:</strong> <a href="${sanitizeHTML(
              job.company_website || "#"
            )}" target="_blank">${sanitizeHTML(
        job.company_website || "N/A"
      )}</a></p>
            <p><strong>Contact:</strong> ${sanitizeHTML(
              job.contact_information || "N/A"
            )}</p>
            <p><strong>Application Process:</strong> ${sanitizeHTML(
              job.application_process || "N/A"
            )}</p>
            <p><strong>Application Deadline:</strong> ${sanitizeHTML(
              job.application_deadline || "N/A"
            )}</p>
            <button class="approve-btn">Approve</button>
            <button class="decline-btn">Decline</button>
          `;

      adminJobList.appendChild(jobItem);

      jobItem
        .querySelector(".approve-btn")
        .addEventListener("click", () => approveJob(job));
      jobItem
        .querySelector(".decline-btn")
        .addEventListener("click", () => declineJob(job.id));
    }

    async function approveJob(job) {
      try {
        console.log("Approving job:", job);
        const { error: insertError } = await supabaseClient
          .from("accepted_jobs")
          .insert([
            {
              title: job.title,
              description: job.description,
              age_requirement: job.age_requirement,
              job_type: job.job_type,
              location: job.location,
              salary_range: job.salary_range,
              education_level: job.education_level,
              experience: job.experience,
              skills: job.skills,
              company_name: job.company_name,
              company_description: job.company_description,
              company_website: job.company_website,
              contact_information: job.contact_information,
              application_process: job.application_process,
              application_deadline: job.application_deadline,
            },
          ]);

        if (insertError) throw insertError;

        await declineJob(job.id); // Remove from pending_jobs
      } catch (error) {
        console.error("Error approving job:", error);
        alert(`Failed to approve job: ${error.message}`);
      }
    }

    async function declineJob(jobId) {
      try {
        console.log("Declining job ID:", jobId);
        const { error } = await supabaseClient
          .from("pending_jobs")
          .delete()
          .eq("id", jobId);

        if (error) throw error;

        document.querySelector(`[data-id="${jobId}"]`)?.remove();
      } catch (error) {
        console.error("Error declining job:", error);
        alert(`Failed to decline job: ${error.message}`);
      }
    }

    async function loadAcceptedJobs() {
      try {
        console.log("Fetching accepted jobs from Supabase...");
        const { data: jobs, error } = await supabaseClient
          .from("accepted_jobs")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        acceptedJobList.innerHTML =
          jobs.length === 0 ? "<p>No accepted jobs.</p>" : "";
        jobs.forEach((job) => displayAcceptedJob(job));
      } catch (error) {
        console.error("Error loading accepted jobs:", error);
        alert(`Failed to load accepted jobs: ${error.message}`);
      }
    }

    function displayAcceptedJob(job) {
      if (document.querySelector(`[data-id="${job.id}"]`)) return;

      const jobItem = document.createElement("div");
      jobItem.classList.add("job-item");
      jobItem.setAttribute("data-id", job.id);
      jobItem.innerHTML = `
            <h2>${sanitizeHTML(job.title)}</h2>
            <p><strong>Description:</strong> ${sanitizeHTML(
              job.description
            )}</p>
            <p><strong>Job Type:</strong> ${sanitizeHTML(
              job.job_type || "N/A"
            )}</p>
            <p><strong>Location:</strong> ${sanitizeHTML(
              job.location || "N/A"
            )}</p>
            <p><strong>Pay:</strong> ${sanitizeHTML(
              job.salary_range || "N/A"
            )}</p>
            <p><strong>Education Level:</strong> ${sanitizeHTML(
              job.education_level || "N/A"
            )}</p>
            <p><strong>Experience:</strong> ${sanitizeHTML(
              job.experience || "N/A"
            )}</p>
            <p><strong>Skills:</strong> ${sanitizeHTML(job.skills || "N/A")}</p>
            <p><strong>Company Name:</strong> ${sanitizeHTML(
              job.company_name || "N/A"
            )}</p>
            <p><strong>Company Description:</strong> ${sanitizeHTML(
              job.company_description || "N/A"
            )}</p>
            <p><strong>Company Website:</strong> <a href="${sanitizeHTML(
              job.company_website || "#"
            )}" target="_blank">${sanitizeHTML(
        job.company_website || "N/A"
      )}</a></p>
            <p><strong>Contact:</strong> ${sanitizeHTML(
              job.contact_information || "N/A"
            )}</p>
            <p><strong>Application Process:</strong> ${sanitizeHTML(
              job.application_process || "N/A"
            )}</p>
            <p><strong>Application Deadline:</strong> ${sanitizeHTML(
              job.application_deadline || "N/A"
            )}</p>
            <button class="delete-btn">Delete</button>
          `;

      acceptedJobList.appendChild(jobItem);

      jobItem
        .querySelector(".delete-btn")
        .addEventListener("click", () => deleteAcceptedJob(job.id));
    }

    async function deleteAcceptedJob(jobId) {
      try {
        console.log("Deleting accepted job ID:", jobId);
        const { error } = await supabaseClient
          .from("accepted_jobs")
          .delete()
          .eq("id", jobId);

        if (error) throw error;

        document.querySelector(`[data-id="${jobId}"]`)?.remove();
      } catch (error) {
        console.error("Error deleting accepted job:", error);
        alert(`Failed to delete accepted job: ${error.message}`);
      }
    }

    // Cleanup subscriptions on page unload
    window.addEventListener("unload", () => {
      supabaseClient.removeChannel(pendingChannel);
      supabaseClient.removeChannel(acceptedChannel);
    });
  } catch (error) {
    console.error("Initialization error:", error);
    alert("Failed to initialize job dashboard");
  }
});
