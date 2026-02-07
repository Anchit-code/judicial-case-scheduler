const API = "http://localhost:3000";

async function submitCase() {
  const res = await fetch(`${API}/add-case`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name.value,
      caseNo: caseNo.value,
      type: type.value
    })
  });
  const data = await res.json();
  result.innerText = JSON.stringify(data, null, 2);
}

async function complete() {
  const res = await fetch(`${API}/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: atype.value,
      actualTime: Number(actual.value)
    })
  });
  log.innerText = JSON.stringify(await res.json(), null, 2);
}
