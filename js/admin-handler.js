document.addEventListener("DOMContentLoaded", () => {
  const adminTableBody = document.getElementById("adminTableBody");
  const adminSearch = document.getElementById("adminSearch");
  const kecamatanSelect = document.getElementById("kecamatanSelect");
  const modalTambah = document.getElementById("modalTambah");
  const modalImport = document.getElementById("modalImport");
  const btnsTambah = [
    document.getElementById("tambahDataBtnSide"),
    document.getElementById("tambahDataBtnMain"),
  ];
  const btnImportSide = document.getElementById("importExcelBtnSide");
  const closeBtns = document.querySelectorAll(".close-modal");
  const formTambah = document.getElementById("formTambah");
  const excelInput = document.getElementById("excelInput");
  const confirmImport = document.getElementById("confirmImport");
  const importPreview = document.getElementById("importPreview");
  let currentAdminData = [...mockDataAnak];
  let importedDataTemp = [];
  if (kecamatanSelect) {
    kecamatanList.forEach((kec) => {
      const option = document.createElement("option");
      option.value = kec;
      option.textContent = kec;
      kecamatanSelect.appendChild(option);
    });
  }
  const renderAdminTable = (data = currentAdminData) => {
    if (!adminTableBody) return;
    adminTableBody.innerHTML = "";
    data.slice(0, 50).forEach((item, index) => {
      const row = `
                <tr>
                    <td style="padding: 1rem; border-bottom: 1px solid var(--border);">${item.nik}</td>
                    <td style="padding: 1rem; border-bottom: 1px solid var(--border);">${item.nama}</td>
                    <td style="padding: 1rem; border-bottom: 1px solid var(--border);">${item.kecamatan}</td>
                    <td style="padding: 1rem; border-bottom: 1px solid var(--border);">
                        <span class="badge-edit" onclick="editData('${item.nik}')">Edit</span>
                        <span class="badge-delete" onclick="deleteData('${item.nik}')">Hapus</span>
                    </td>
                </tr>
            `;
      adminTableBody.insertAdjacentHTML("beforeend", row);
    });
  };
  const openModal = (modal) => (modal.style.display = "flex");
  const closeModal = (modal) => (modal.style.display = "none");
  btnsTambah.forEach((btn) =>
    btn?.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(modalTambah);
    }),
  );
  btnImportSide?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal(modalImport);
  });
  closeBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      closeModal(modalTambah);
      closeModal(modalImport);
    }),
  );
  window.onclick = (event) => {
    if (event.target == modalTambah) closeModal(modalTambah);
    if (event.target == modalImport) closeModal(modalImport);
  };
  formTambah?.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(formTambah);
    const newData = {
      nik: formData.get("nik"),
      nama: formData.get("nama"),
      jk: formData.get("jk"),
      kecamatan: formData.get("kecamatan"),
      sekolah: formData.get("sekolah"),
      perangkat: formData.get("perangkat"),
      internet: formData.get("internet"),
      literasi: Math.floor(Math.random() * 100),
    };
    currentAdminData.unshift(newData);
    saveData(currentAdminData);
    renderAdminTable();
    closeModal(modalTambah);
    formTambah.reset();
    alert("Data berhasil ditambahkan!");
  });
  excelInput?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      if (data.length > 0) {
        importedDataTemp = data.map((row) => ({
          nik: row.NIK || row.nik || "",
          nama: row.Nama || row.nama || "",
          jk: row.JK || row.jk || "L",
          kecamatan: row.Kecamatan || row.kecamatan || "",
          sekolah: row.Sekolah || row.sekolah || "",
          perangkat: row.Perangkat || row.perangkat || "Tidak Ada",
          internet: row.Internet || row.internet || "Tidak Ada",
          literasi: row.Literasi || row.literasi || 0,
        }));
        importPreview.innerHTML = `File terpilih: <b>${file.name}</b> (${importedDataTemp.length} baris ditemukan)`;
        confirmImport.disabled = false;
      } else {
        importPreview.innerHTML = "File kosong atau format tidak sesuai.";
        confirmImport.disabled = true;
      }
    };
    reader.readAsBinaryString(file);
  });
  confirmImport?.addEventListener("click", () => {
    currentAdminData = [...importedDataTemp, ...currentAdminData];
    saveData(currentAdminData);
    renderAdminTable();
    closeModal(modalImport);
    alert(`${importedDataTemp.length} data berhasil diimport!`);
    confirmImport.disabled = true;
    importPreview.innerHTML = "Belum ada file dipilih.";
    excelInput.value = "";
  });
  adminSearch?.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = currentAdminData.filter(
      (item) =>
        item.nik.toLowerCase().includes(term) ||
        item.nama.toLowerCase().includes(term),
    );
    renderAdminTable(filtered);
  });
  window.deleteData = (nik) => {
    if (confirm("Apakah Anda yakin ingin menghapus data ini?")) {
      currentAdminData = currentAdminData.filter((item) => item.nik !== nik);
      saveData(currentAdminData);
      renderAdminTable();
    }
  };
  window.editData = (nik) => {
    const item = currentAdminData.find((i) => i.nik === nik);
    if (item) {
      const form = document.getElementById("formTambah");
      form.nik.value = item.nik;
      form.nama.value = item.nama;
      form.jk.value = item.jk;
      form.kecamatan.value = item.kecamatan;
      form.sekolah.value = item.sekolah;
      form.perangkat.value = item.perangkat;
      form.internet.value = item.internet;
      modalTambah.querySelector("h2").textContent = "Edit Data Anak";
      modalTambah.querySelector('button[type="submit"]').textContent =
        "Update Data";
      const originalOnSubmit = form.onsubmit;
      form.onsubmit = (e) => {
        e.preventDefault();
        const index = currentAdminData.findIndex((i) => i.nik === nik);
        if (index !== -1) {
          currentAdminData[index] = {
            ...item,
            nik: form.nik.value,
            nama: form.nama.value,
            jk: form.jk.value,
            kecamatan: form.kecamatan.value,
            sekolah: form.sekolah.value,
            perangkat: form.perangkat.value,
            internet: form.internet.value,
          };
          saveData(currentAdminData);
          renderAdminTable();
          closeModal(modalTambah);
          form.reset();
          modalTambah.querySelector("h2").textContent = "Tambah Data Anak";
          modalTambah.querySelector('button[type="submit"]').textContent =
            "Simpan Data";
          form.onsubmit = originalOnSubmit;
        }
      };
      openModal(modalTambah);
    }
  };
  renderAdminTable();
});
