import { useState } from "react";
import api, { API_ORIGIN } from "../api";

export default function FileUploader({ onUploaded, label }) {
  const [uploading, setUploading] = useState(false);
  const [info, setInfo] = useState("");

  const handleChange = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    setInfo("");
    try {
      const { data } = await api.post("/upload", formData);
      onUploaded(`${API_ORIGIN}${data.url}`, data.name);
      setInfo(`Đã tải lên: ${data.name}`);
    } catch (err) {
      setInfo(err.response?.data?.message || "Tải file thất bại");
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  return (
    <div className="file-box">
      <div style={{ marginBottom: 6 }}>{label || "Tải file lên (tối đa 10MB)"}</div>
      <input type="file" onChange={handleChange} disabled={uploading} />
      {uploading && <div className="muted">Đang tải lên...</div>}
      {info && <div className="muted">{info}</div>}
    </div>
  );
}