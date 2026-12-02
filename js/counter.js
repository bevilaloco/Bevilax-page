/**
 * Contador de Visitantes Únicos (Supabase)
 * - Gera e persiste um identificador anônimo aleatório por navegador/dispositivo
 * - Não conta atualizações da página como novas visitas (unicidade garantida no banco)
 * - Usa apenas a chave pública "anon" via função RPC segura (nunca service_role)
 * - Nunca inventa números: exibe "—" enquanto o Supabase não estiver configurado
 */

const VISITOR_KEY = "bevilax_unique_visitor_id";

function getOrCreateVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (id && id.length >= 8) return id;

  if (window.crypto?.randomUUID) {
    id = window.crypto.randomUUID();
  } else {
    id = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }

  localStorage.setItem(VISITOR_KEY, id);
  return id;
}

function formatCount(value) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function updateCounterUI(text, title) {
  const navCount = document.getElementById("visitor-count");
  const footerCount = document.getElementById("footer-visitor-count");
  const pill = document.getElementById("views-pill");

  if (navCount) navCount.textContent = text;
  if (footerCount) footerCount.textContent = text;
  if (pill && title) pill.title = title;
}

export async function initVisitorCounter(counterConfig) {
  const visitorId = getOrCreateVisitorId();

  const url = (counterConfig?.supabaseUrl || "").trim().replace(/\/+$/, "");
  const anonKey = (counterConfig?.supabaseAnonKey || "").trim();
  const rpcName = counterConfig?.rpcRegisterFunction || "register_unique_visitor";

  if (!url || !anonKey) {
    updateCounterUI(
      "—",
      "Configure supabaseUrl e supabaseAnonKey em config/site.config.js para ativar a contagem global."
    );
    return;
  }

  try {
    const response = await fetch(`${url}/rest/v1/rpc/${rpcName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ p_visitor_id: visitorId }),
    });

    if (!response.ok) {
      throw new Error(`Supabase RPC HTTP ${response.status}`);
    }

    const total = await response.json();
    if (typeof total === "number" && Number.isFinite(total)) {
      updateCounterUI(
        formatCount(total),
        "Visitantes únicos aproximados por navegador/dispositivo"
      );
    } else {
      updateCounterUI("—");
    }
  } catch (err) {
    console.warn("[VisitorCounter] Não foi possível consultar o Supabase:", err);
    updateCounterUI("—", "Contador temporariamente indisponível");
  }
}
