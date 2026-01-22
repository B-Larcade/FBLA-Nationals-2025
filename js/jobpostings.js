const { createClient } = supabase;

const supabaseClient = createClient(
  "*",
  "*"
);

function sanitizeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", async function () {
  try {
   
    const acceptedJobList = document.getElementById("acceptedJobList");

    if (!acceptedJobList) {
      console.error("Error: 'acceptedJobList' element not found in HTML.");
      alert("Page setup error: Missing 'acceptedJobList' element.");
      return;
    }

   
    await loadAcceptedJobs();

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

    window.addEventListener("unload", () => {
      supabaseClient.removeChannel(acceptedChannel);
    });
  } catch (error) {
    console.error("Initialization error:", error);
    alert(`Failed to initialize: ${error.message}`);
  }
});