import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import AdminSelect from "../components/shared/AdminSelect";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiTrash2,
  FiEye,
  FiRefreshCw,
} from "react-icons/fi";
import { MdPets } from "react-icons/md";
import { petApi } from "../services/api";
import toast from "react-hot-toast";

const Pets = () => {
  const [pets, setPets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpecies, setFilterSpecies] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);
  const [showPetModal, setShowPetModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);

  useEffect(() => {
    fetchPetStats();
    fetchPets();
  }, [currentPage, searchTerm, filterSpecies, filterStatus]);

  const fetchPetStats = async () => {
    try {
      const response = await petApi.getPetStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching pet stats:", error);
      toast.error("Failed to fetch pet statistics");
    }
  };

  const fetchPets = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 20,
        search: searchTerm || undefined,
        species: filterSpecies || undefined,
        status: filterStatus || undefined,
      };

      const response = await petApi.getAllPets(params);
      setPets(response.data.pets);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error("Error fetching pets:", error);
      toast.error("Failed to fetch pets");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (petId, newStatus) => {
    try {
      await petApi.updatePetStatus(petId, newStatus);
      toast.success("Pet status updated successfully");
      fetchPets();
      fetchPetStats();
    } catch (error) {
      console.error("Error updating pet status:", error);
      toast.error("Failed to update pet status");
    }
  };

  const handleDeletePet = async () => {
    try {
      await petApi.deletePet(petToDelete._id);
      toast.success("Pet deleted successfully");
      setShowDeleteModal(false);
      setPetToDelete(null);
      fetchPets();
      fetchPetStats();
    } catch (error) {
      console.error("Error deleting pet:", error);
      toast.error("Failed to delete pet");
    }
  };

  const handleViewPet = (pet) => {
    setSelectedPet(pet);
    setShowPetModal(true);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setFilterSpecies("");
    setFilterStatus("");
    setCurrentPage(1);
  };

  const siteApi =
    (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/$/, "");

  const petImage = (src) => {
    if (!src || typeof src !== "string") return "";
    const upload = src.match(/\/api\/uploads\/([a-f0-9-]{36})/);
    if (upload) return `${siteApi}/pets/media/${upload[1]}`;
    if (/^https?:\/\//i.test(src)) return src;
    return "";
  };

  const petTitle = (pet) => pet?.name || pet?.title || "Pet";

  const ownerName = (pet) => {
    const person = [pet?.createdBy?.firstName, pet?.createdBy?.lastName]
      .filter(Boolean)
      .join(" ");
    return person || pet?.createdBy?.companyName || pet?.createdBy?.email || "—";
  };

  const petAge = (months) => {
    const value = Number(months);
    if (!Number.isFinite(value) || value < 0) return "—";
    if (value < 12) return `${value} mo`;
    const years = Math.floor(value / 12);
    const rest = value % 12;
    return rest ? `${years} yr ${rest} mo` : `${years} yr`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "Rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "Pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const StatCard = ({ title, value, icon: Icon, color = "blue" }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="pet-stat-card"
    >
      <div className="pet-stat-top">
        <p className={`pet-stat-label text-${color}-400`}>{title}</p>
        <Icon className={`pet-stat-icon text-${color}-400`} />
      </div>
      <p className="pet-stat-value">{value}</p>
    </motion.div>
  );

  if (loading && currentPage === 1) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400">Loading pets...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-200">Pets Management</h1>
          <p className="text-slate-400 mt-1">Manage all pets in the system</p>
        </div>
        <button
          onClick={fetchPets}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
        >
          <FiRefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="pet-stat-grid">
        <StatCard
          title="Total Pets"
          value={stats.totalPets?.toLocaleString() || "0"}
          icon={MdPets}
          color="blue"
        />
        <StatCard
          title="Approved"
          value={
            stats.petsByStatus?.find((s) => s._id === "Approved")?.count || 0
          }
          icon={MdPets}
          color="green"
        />
        <StatCard
          title="Pending"
          value={
            stats.petsByStatus?.find((s) => s._id === "Pending")?.count || 0
          }
          icon={MdPets}
          color="yellow"
        />
        <StatCard
          title="Top Breed"
          value={stats.petsByMake?.[0]?._id || "N/A"}
          icon={MdPets}
          color="yellow"
        />
      </div>

      {/* Filters */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search pets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <AdminSelect
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Species</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Bird">Bird</option>
            <option value="Rabbit">Rabbit</option>
            <option value="Other">Other</option>
          </AdminSelect>

          <AdminSelect
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Status</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </AdminSelect>

          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors flex items-center space-x-2"
          >
            <FiFilter size={16} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Pets Grid - Mobile Responsive */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {pets.map((pet) => (
          <motion.div
            key={pet._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-xl overflow-hidden hover:border-blue-500/30 transition-all duration-200"
          >
            {/* Pet Image */}
            <div className="relative bg-slate-800" style={{ height: 260 }}>
              {petImage(pet.images?.[0]) ? (
                <img
                  src={petImage(pet.images[0])}
                  alt={petTitle(pet)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <MdPets className="h-16 w-16 text-slate-600" />
                </div>
              )}

              {/* Status Badge */}
              <div className="absolute top-3 right-3">
                <span
                  className={`px-2 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                    pet.status
                  )}`}
                >
                  {pet.status}
                </span>
              </div>

              {/* Price Badge */}
              <div className="absolute bottom-3 left-3">
                <span className="px-2 py-1 bg-slate-900/80 text-slate-200 rounded-lg text-md font-bold">
                  {pet.location?.city || pet.breed || pet.species || "Pet"}
                </span>
              </div>
            </div>

            {/* Pet Details */}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-slate-200 mb-1">
                {petTitle(pet)}
              </h3>
              <p className="text-slate-400 text-md mb-2">
                {[pet.breed, pet.species].filter(Boolean).join(" · ") || "—"}
              </p>

              <div className="flex items-center justify-between text-sm text-slate-400 mb-3">
                <span>{pet.gender || "—"}</span>
                <span>{petAge(pet.ageMonths)}</span>
              </div>

              <div className="text-sm text-slate-400 mb-4">
                <p>Owner: {ownerName(pet)}</p>
                <p>Added: {new Date(pet.createdAt).toLocaleDateString()}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <AdminSelect
                  value={pet.status}
                  onChange={(e) => handleStatusChange(pet._id, e.target.value)}
                  className="text-sm bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </AdminSelect>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleViewPet(pet)}
                    className="p-2 text-slate-400 hover:text-blue-400 transition-colors"
                    title="View Details"
                  >
                    <FiEye size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setPetToDelete(pet);
                      setShowDeleteModal(true);
                    }}
                    className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                    title="Delete Pet"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-8">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-slate-800 text-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-700 transition-colors"
          >
            Previous
          </button>

          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-2 rounded-lg transition-colors ${currentPage === pageNum
                    ? "bg-blue-500 text-white"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                    }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() =>
              setCurrentPage(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-slate-800 text-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-700 transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div
          onMouseDown={() => {
            setShowDeleteModal(false);
            setPetToDelete(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "rgba(17, 14, 12, 0.55)",
          }}
        >
            <div
              onMouseDown={(event) => event.stopPropagation()}
              className="bg-slate-800 rounded-lg text-left shadow-xl border border-slate-700"
              style={{ width: "min(640px, calc(100vw - 64px))" }}
            >
              <div className="bg-slate-800 px-8 pt-7 pb-5">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-500/20 sm:mx-0 sm:h-10 sm:w-10">
                    <FiTrash2 className="h-6 w-6 text-red-400" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-slate-200">
                      Delete Pet
                    </h3>
                    <div className="mt-2">
                      <p className="text-md text-slate-400">
                        Are you sure you want to delete {petTitle(petToDelete)}? This action
                        cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-700/50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={handleDeletePet}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-md"
                >
                  Delete
                </button>
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setPetToDelete(null);
                  }}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-600 shadow-sm px-4 py-2 bg-slate-800 text-base font-medium text-slate-200 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-md"
                >
                  Cancel
                </button>
              </div>
            </div>
        </div>
      )}

      {/* Enhanced Pet Details Modal */}
      {showPetModal && selectedPet && createPortal(
        <div
          className="dash-main"
          onMouseDown={() => {
            setShowPetModal(false);
            setSelectedPet(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 32,
            background: "rgba(17, 14, 12, 0.55)",
          }}
        >
            <div
              onMouseDown={(event) => event.stopPropagation()}
              className="bg-slate-800 rounded-lg text-left shadow-xl border border-slate-700"
              style={{
                width: "min(1280px, calc(100vw - 64px))",
                flexShrink: 0,
                maxHeight: "calc(100vh - 64px)",
                overflow: "auto",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "28px 36px", borderBottom: "1px solid var(--line)" }}>
                <h3 className="text-xl font-bold text-slate-200" style={{ margin: 0 }}>
                  {petTitle(selectedPet)}
                </h3>
                <div
                  className={`px-3 py-1 rounded-full text-md font-medium border ${getStatusColor(
                    selectedPet.status
                  )}`}
                >
                  {selectedPet.status}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "minmax(320px, 420px) minmax(0, 1fr)", gap: 40, padding: "32px 36px", alignItems: "start" }}>
                <div>
                  {petImage(selectedPet.images?.[0]) ? (
                    <div style={{ display: "grid", gap: 12 }}>
                      <img
                        src={petImage(selectedPet.images[0])}
                        alt={petTitle(selectedPet)}
                        style={{ width: "100%", height: 300, objectFit: "cover", borderRadius: 12 }}
                      />
                      {selectedPet.images.length > 1 && (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
                          {selectedPet.images.slice(1, 5).map((image, index) => (
                            <img
                              key={index}
                              src={petImage(image)}
                              alt={petTitle(selectedPet)}
                              style={{ width: "100%", height: 72, objectFit: "cover", borderRadius: 8 }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-slate-700" style={{ width: "100%", height: 300, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <MdPets className="h-16 w-16 text-slate-500" />
                    </div>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "22px 36px" }}>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Name</label>
                    <p className="text-lg font-bold text-green-400" style={{ margin: "6px 0 0" }}>
                      {petTitle(selectedPet)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Species</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {selectedPet.species || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Breed</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {selectedPet.breed || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Age</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {petAge(selectedPet.ageMonths)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Sex</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {selectedPet.gender || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">City</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {selectedPet.location?.city || "—"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Owner</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {ownerName(selectedPet)}
                    </p>
                    <p className="text-slate-400 text-md" style={{ margin: "4px 0 0" }}>
                      {selectedPet.createdBy?.email}
                    </p>
                  </div>
                  <div>
                    <label className="block text-md font-medium text-slate-400">Added</label>
                    <p className="text-slate-200" style={{ margin: "6px 0 0" }}>
                      {new Date(selectedPet.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label className="block text-md font-medium text-slate-400">Description</label>
                    <p className="text-slate-200 text-md" style={{ margin: "6px 0 0", lineHeight: 1.6 }}>
                      {selectedPet.description || "No description available"}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", padding: "18px 36px 24px" }}>
                <button
                  onClick={() => {
                    setShowPetModal(false);
                    setSelectedPet(null);
                  }}
                  className="inline-flex justify-center rounded-md border border-slate-600 px-5 py-2 bg-slate-800 text-base font-medium text-slate-200 hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Pets;
