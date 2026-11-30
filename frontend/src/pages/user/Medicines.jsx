import Footer from "../../component/user/Footer.jsx";
import MedicineCatalog from "../../component/user/Medicines.jsx";
import Navbar from "../../component/user/Navbar.jsx";
import { useEffect, useState } from "react";
import api from "../../api/api.js";

function Medicines() {
    const [medicines, setMedicines] = useState([]);
    const [filteredMedicines, setFilteredMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
  const fetchMedicines = async () => {
    try {
      const response = await api.get("/medicines/user");
      setMedicines(response.data.medicines);
      setFilteredMedicines(response.data.medicines);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load medicines.");
    } finally {
      setLoading(false);
    }
  };

  fetchMedicines();
}, []);


const handleSearch = async(query)=>{
  try{
    console.log(query)
    
    const response = medicines.filter((medicine)=>
    medicine.name.toLowerCase().includes(query.toLowerCase()))
    setFilteredMedicines(response);
    console.log(response)

    return response
  }catch(error){
    return error
  }
}
  return (
    <div className="min-h-screen min-w-0 bg-white">
  <Navbar search={handleSearch}/>

  <main className="w-full min-w-0">
    {loading && (
      <p className="p-8 text-center text-sm text-slate-500">
        Loading medicines...
      </p>
    )}

    {error && (
      <p role="alert" className="p-8 text-center text-sm text-red-700">
        Unable to load medicines: {error}
      </p>
    )}

    {!loading && !error && (
      <MedicineCatalog medicines={filteredMedicines} />
    )}
  </main>

  <Footer />
</div>
  );
}

export default Medicines;