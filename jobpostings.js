// Ensure Supabase is properly imported (e.g., via CDN or module)
const { createClient } = supabase; // Adjust based on your setup (see notes below)

// Initialize Supabase client
const supabaseClient = createClient(
  "https://qrsfiwukhbabeinqpqye.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2Zpd3VraGJhYmVpbnFwcXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1NDEyODMsImV4cCI6MjA2NDExNzI4M30.5S60Z6dyjiPI0pxIkR9-s9ga4sGx2XcIqrqpshYa8aU"
);

// Utility function to sanitize HTML and prevent XSS
function sanitizeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Load and display accepted jobs when the page is ready
document.addEventListener("DOMContentLoaded", async function () {
  try {
    // Get the DOM element where accepted jobs will be displayed
    const acceptedJobList = document.getElementById("acceptedJobList");

    if (!acceptedJobList) {
      console.error("Error: 'acceptedJobList' element not found in HTML.");
      alert("Page setup error: Missing 'acceptedJobList' element.");
      return;
    }

    // Load accepted jobs initially
    await loadAcceptedJobs();

    // Set up real-time subscription for updates
    const acceptedChannel = supabaseClient
      .channel("accepted_jobs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "accepted_jobs" },
        (payload) => {
          console.log("Accepted jobs changed:", payload);
          loadAcceptedJobs(); // Refresh the list on any change
        }
      )
      .subscribe();

    // Function to fetch accepted jobs from Supabase
    async function loadAcceptedJobs() {
      try {
        console.log("Fetching accepted jobs from Supabase...");
        const { data: jobs, error } = await supabaseClient
          .from("accepted_jobs")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          throw new Error(`Supabase error: ${error.message}`);
        }

        // Clear the list and display a message if no jobs exist
        acceptedJobList.innerHTML =
          jobs.length === 0 ? "<p>No accepted jobs.</p>" : "";

        // Display each job
        jobs.forEach((job) => displayAcceptedJob(job));
      } catch (error) {
        console.error("Error loading accepted jobs:", error);
        alert(`Failed to load accepted jobs: ${error.message}`);
      }
    }

    // Function to display a single accepted job
    function displayAcceptedJob(job) {
      // Skip if the job is already displayed (avoid duplicates)
      if (document.querySelector(`[data-id="${job.id}"]`)) return;

      const jobItem = document.createElement("div");
      jobItem.classList.add("job-item");
      jobItem.setAttribute("data-id", job.id);
      jobItem.innerHTML = `
        <h2>${sanitizeHTML(job.title)}</h2>
        <p><strong>Description:</strong> ${sanitizeHTML(job.description)}</p>
        <p><strong>Job Type:</strong> ${sanitizeHTML(job.job_type || "N/A")}</p>
        <p><strong>Location:</strong> ${sanitizeHTML(job.location || "N/A")}</p>
        <p><strong>Pay:</strong> ${sanitizeHTML(job.salary_range || "N/A")}</p>
        <p><strong>Education Level:</strong> ${sanitizeHTML(job.education_level || "N/A")}</p>
        <p><strong>Experience:</strong> ${sanitizeHTML(job.experience || "N/A")}</p>
        <p><strong>Skills:</strong> ${sanitizeHTML(job.skills || "N/A")}</p>
        <p><strong>Company Name:</strong> ${sanitizeHTML(job.company_name || "N/A")}</p>
        <p><strong>Company Description:</strong> ${sanitizeHTML(job.company_description || "N/A")}</p>
        <p><strong>Company Website:</strong> <a href="${sanitizeHTML(job.company_website || "#")}" target="_blank">${sanitizeHTML(job.company_website || "N/A")}</a></p>
        <p><strong>Contact:</strong> ${sanitizeHTML(job.contact_information || "N/A")}</p>
        <p><strong>Application Process:</strong> ${sanitizeHTML(job.application_process || "N/A")}</p>
        <p><strong>Application Deadline:</strong> ${sanitizeHTML(job.application_deadline || "N/A")}</p>
      `;

      acceptedJobList.appendChild(jobItem);

    }



    // Cleanup subscription when the page unloads
    window.addEventListener("unload", () => {
      supabaseClient.removeChannel(acceptedChannel);
    });
  } catch (error) {
    console.error("Initialization error:", error);
    alert(`Failed to initialize: ${error.message}`);
  }
});