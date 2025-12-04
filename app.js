// 🚀 Initialize Supabase
const supabaseUrl = "https://guhxxbrzbtapkkodiczz.supabase.co";
const supabaseKey = "sb_publishable_FsLuWlkyc0CXpYTB6lkNtg_Ir8gN04t";
const client = supabase.createClient(supabaseUrl, supabaseKey);

// Elements
const tableBody = document.getElementById("tableBody");
const filterBuyerType = document.getElementById("filterBuyerType");
const filterProduct = document.getElementById("filterProduct");
const filterMinScore = document.getElementById("filterMinScore");
const filterSearch = document.getElementById("filterSearch");

// Fetch and render leads
async function loadLeads() {
  let query = client
    .from("classified_leads")
    .select("*")
    .order("lead_score", { ascending: false });

  // Filters
  const buyerType = filterBuyerType.value.trim();
  if (buyerType) query = query.ilike("buyer_type", `%${buyerType}%`);

  const product = filterProduct.value.trim();
  if (product) query = query.contains("likely_products", [product]);

  const minScore = filterMinScore.value;
  if (minScore) query = query.gte("lead_score", minScore);

  const searchTerm = filterSearch.value.trim();
  if (searchTerm) query = query.ilike("domain", `%${searchTerm}%`);

  const { data, error } = await query;

  if (error) {
    console.error("Error loading leads:", error);
    return;
  }

  renderTable(data);
}

function renderTable(leads) {
  tableBody.innerHTML = "";

  leads.forEach(lead => {
    const row = document.createElement("tr");
    row.className = "border-b hover:bg-gray-50";

    row.innerHTML = `
      <td class="p-3">${lead.domain}</td>
      <td class="p-3">${lead.buyer_type}</td>
      <td class="p-3">${lead.likely_products?.join(", ")}</td>
      <td class="p-3 font-bold">${lead.lead_score}</td>
      <td class="p-3">
        <button class="bg-blue-500 text-white px-3 py-1 rounded"
                onclick='showDetails(${JSON.stringify(lead)})'>
          View
        </button>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

// Modal functions
function showDetails(lead) {
  const modal = document.getElementById("detailsModal");
  const content = document.getElementById("detailsContent");

  content.innerHTML = `
    <p><b>Domain:</b> ${lead.domain}</p>
    <p><b>Buyer Type:</b> ${lead.buyer_type}</p>
    <p><b>Products:</b> ${lead.likely_products?.join(", ")}</p>
    <p><b>Company Size:</b> ${lead.company_size}</p>
    <p><b>Score:</b> ${lead.lead_score}</p>
    <p><b>Emails:</b> ${lead.emails?.join(", ")}</p>
    <p><b>Phones:</b> ${lead.phone_numbers?.join(", ")}</p>
    <p class="mt-4"><b>Summary:</b></p>
    <p>${lead.summary}</p>
  `;

  modal.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("detailsModal").classList.add("hidden");
}

// Re-load on filters
filterBuyerType.onchange = loadLeads;
filterProduct.onchange = loadLeads;
filterMinScore.oninput = loadLeads;
filterSearch.oninput = loadLeads;

// Load on page start
loadLeads();
