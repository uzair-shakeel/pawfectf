import React, { useState, useEffect } from 'react';
import { Eye, Check, X, Clock, AlertTriangle, MapPin, User, Phone, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { petApi } from '../services/api';

const siteApi = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/$/, "");

const petImage = (src) => {
  if (!src || typeof src !== "string") return "";
  const upload = src.match(/\/api\/uploads\/([a-f0-9-]{36})/);
  if (upload) return `${siteApi}/pets/media/${upload[1]}`;
  if (/^https?:\/\//i.test(src)) return src;
  return "";
};

const petAge = (months) => {
  const value = Number(months);
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value < 12) return `${value} mo`;
  const years = Math.floor(value / 12);
  const rest = value % 12;
  return rest ? `${years} yr ${rest} mo` : `${years} yr`;
};

const ownerOf = (pet) => {
  const person = [pet?.createdBy?.firstName, pet?.createdBy?.lastName].filter(Boolean).join(" ");
  return {
    name: person || pet?.createdBy?.companyName || "—",
    email: pet?.createdBy?.email || "—",
    phone: pet?.createdBy?.phoneNumbers?.[0] || pet?.createdBy?.phoneNumber || "—",
  };
};

const FoodPetApprovals = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchPendingPets();
  }, []);

  const fetchPendingPets = async () => {
    try {
      setLoading(true);
      const response = await petApi.getAllPets({
        status: 'Pending',
        limit: 100
      });

      const petsData = response.data?.pets || response.data || [];

      const formattedPets = petsData
        .filter((pet) => pet.type !== "food_donation")
        .map((pet) => {
          const owner = ownerOf(pet);
          const images = (Array.isArray(pet.images) ? pet.images : [])
            .map(petImage)
            .filter(Boolean);
          return {
            id: pet._id,
            name: pet.name || pet.title || "Pet",
            species: pet.species || "—",
            breed: pet.breed || "—",
            age: petAge(pet.ageMonths),
            gender: pet.gender || "—",
            size: pet.size || "",
            description: pet.description || "No description provided",
            images,
            city: pet.location?.city || pet.location?.region || "—",
            urgency: pet.isUrgent || pet.foodNeed?.urgency === "critical" || pet.foodNeed?.urgency === "high"
              ? (pet.isUrgent ? "high" : pet.foodNeed.urgency)
              : "",
            foodNeed: pet.foodNeed?.reason || pet.foodNeed?.estimatedCost ? pet.foodNeed : null,
            shelter: pet.shelter?.name ? pet.shelter : null,
            submittedBy: owner,
            createdAt: pet.createdAt || new Date(),
          };
        });

      setPets(formattedPets);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching pending pets:', error);
      toast.error('Failed to load pending approvals');
      setLoading(false);
    }
  };

  const handleApprove = async (petId) => {
    setActionLoading(true);
    try {
      await petApi.updatePetStatus(petId, 'Approved');

      setPets(prev => prev.filter(pet => pet.id !== petId));
      toast.success('Pet approved successfully! It will now appear for donations.');
      setShowModal(false);
      fetchPendingPets();
    } catch (error) {
      console.error('Error approving pet:', error);
      toast.error('Failed to approve pet');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (petId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setActionLoading(true);
    try {
      await petApi.updatePetStatus(petId, 'Rejected');

      setPets(prev => prev.filter(pet => pet.id !== petId));
      toast.success('Pet rejected. The submitter has been notified.');
      setShowModal(false);
      setRejectionReason('');
      fetchPendingPets();
    } catch (error) {
      console.error('Error rejecting pet:', error);
      toast.error('Failed to reject pet');
    } finally {
      setActionLoading(false);
    }
  };

  const openPetModal = (pet) => {
    setSelectedPet(pet);
    setShowModal(true);
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200',
      high: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200',
      critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200'
    };
    return colors[urgency] || colors.medium;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="p-6 min-h-screen" style={{ background: 'transparent' }}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 dark:bg-gray-700 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-700 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white dark:text-white mb-2">Food Pet Approvals</h1>
        <p className="text-gray-400 dark:text-gray-400">Review pending pets. Approve a listing to show it on the website.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 rounded-lg shadow p-6 border border-gray-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-bold text-white">{pets.length}</p>
              <p className="text-md text-gray-400">Pending Approval</p>
            </div>
            <Clock className="approval-stat-icon text-yellow-400" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg shadow p-6 border border-gray-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-bold text-white">{pets.filter(p => p.urgency === 'critical' || p.urgency === 'high').length}</p>
              <p className="text-md text-gray-400">Urgent Cases</p>
            </div>
            <AlertTriangle className="approval-stat-icon text-red-400" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg shadow p-6 border border-gray-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-bold text-white">24h</p>
              <p className="text-md text-gray-400">Avg Review Time</p>
            </div>
            <Eye className="approval-stat-icon text-blue-400" />
          </div>
        </div>
      </div>

      {/* Pending Pets List */}
      <div className="bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-700">
        {pets.length === 0 ? (
          <div className="p-12 text-center">
            <Check className="h-12 w-12 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">All caught up!</h3>
            <p className="text-gray-400">No pets are currently waiting for approval.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {pets.map((pet) => (
              <div key={pet.id} className="approval-pet">
                {pet.images[0] ? (
                  <img src={pet.images[0]} alt={pet.name} />
                ) : (
                  <div className="approval-pet-photo" />
                )}
                <div className="approval-pet-copy">
                  <div className="approval-pet-name">
                    {pet.name}
                    {pet.urgency ? (
                      <span className={`approval-pet-badge ${getUrgencyColor(pet.urgency)}`}>
                        {pet.urgency}
                      </span>
                    ) : null}
                  </div>
                  <p className="approval-pet-facts">
                    {[pet.breed, pet.species, pet.age, pet.gender].filter((part) => part && part !== "—").join(" · ")}
                  </p>
                  <p className="approval-pet-meta">
                    <MapPin />
                    {pet.city}
                    <User />
                    {pet.submittedBy.name}
                    <span>Submitted {formatDate(pet.createdAt)}</span>
                  </p>
                  <p className="approval-pet-desc">{pet.description}</p>
                  <div className="approval-pet-actions">
                    <button
                      onClick={() => openPetModal(pet)}
                      className="approval-review"
                    >
                      <Eye />
                      Review
                    </button>
                    <button
                      onClick={() => handleApprove(pet.id)}
                      disabled={actionLoading}
                      className="approval-approve"
                    >
                      <Check />
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pet Details Modal */}
      {showModal && selectedPet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ padding: 32 }}>
          <div
            className="bg-gray-800 rounded-lg overflow-y-auto"
            style={{ width: "min(1280px, calc(100vw - 64px))", maxHeight: "calc(100vh - 48px)" }}
          >
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">Review Pet Application</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Pet Information */}
              <div className="space-y-6">
                <div>
                  {selectedPet.images[0] ? (
                    <img
                      src={selectedPet.images[0]}
                      alt={selectedPet.name}
                      className="w-full object-cover rounded-lg"
                      style={{ height: 420 }}
                    />
                  ) : (
                    <div className="w-full rounded-lg bg-gray-700" style={{ height: 420 }} />
                  )}
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-3">Pet Details</h4>
                  <div className="grid grid-cols-2 gap-3 text-md text-gray-300">
                    <div><span className="font-medium">Name:</span> {selectedPet.name}</div>
                    <div><span className="font-medium">Species:</span> {selectedPet.species}</div>
                    <div><span className="font-medium">Breed:</span> {selectedPet.breed}</div>
                    <div><span className="font-medium">Age:</span> {selectedPet.age}</div>
                    <div><span className="font-medium">Gender:</span> {selectedPet.gender}</div>
                    <div><span className="font-medium">City:</span> {selectedPet.city}</div>
                  </div>
                </div>
              </div>

              {/* Application Details */}
              <div className="space-y-6">
                {selectedPet.foodNeed ? (
                <div>
                  <h4 className="font-semibold text-white mb-3">Food Need Information</h4>
                  <div className="bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 space-y-2">
                    <div className="dark:text-gray-200"><span className="font-medium">Reason:</span> {selectedPet.foodNeed.reason || "—"}</div>
                    {selectedPet.foodNeed.estimatedCost ? (
                      <div className="dark:text-gray-200"><span className="font-medium">Estimated Cost:</span> ₹{selectedPet.foodNeed.estimatedCost}</div>
                    ) : null}
                    {selectedPet.urgency ? (
                      <div className="dark:text-gray-200"><span className="font-medium">Priority:</span>
                        <span className={`ml-2 px-2 py-1 rounded-full text-sm ${getUrgencyColor(selectedPet.urgency)}`}>
                          {selectedPet.urgency}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
                ) : null}

                {selectedPet.shelter ? (
                <div>
                  <h4 className="font-semibold text-white mb-3">Shelter Information</h4>
                  <div className="space-y-2 text-md text-gray-300">
                    <div><span className="font-medium">Name:</span> {selectedPet.shelter.name}</div>
                    {selectedPet.shelter.address ? <div><span className="font-medium">Address:</span> {selectedPet.shelter.address}</div> : null}
                    {selectedPet.shelter.contactPhone ? (
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {selectedPet.shelter.contactPhone}
                      </div>
                    ) : null}
                    {selectedPet.shelter.contactEmail ? (
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        {selectedPet.shelter.contactEmail}
                      </div>
                    ) : null}
                  </div>
                </div>
                ) : null}

                <div>
                  <h4 className="font-semibold text-white mb-3">Submitted By</h4>
                  <div className="space-y-2 text-md text-gray-300">
                    <div><span className="font-medium">Name:</span> {selectedPet.submittedBy.name}</div>
                    <div><span className="font-medium">Email:</span> {selectedPet.submittedBy.email}</div>
                    <div><span className="font-medium">Phone:</span> {selectedPet.submittedBy.phone}</div>
                    <div><span className="font-medium">Submitted:</span> {formatDate(selectedPet.createdAt)}</div>
                  </div>
                </div>

              </div>
            </div>
              <div style={{ marginTop: 28 }}>
                <h5 className="font-medium text-white mb-2">Description</h5>
                <p className="text-md text-gray-300" style={{ width: "100%", lineHeight: 1.6 }}>{selectedPet.description}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-gray-700">
              <div className="mb-4">
                <label className="block text-md font-medium text-gray-300 mb-2">
                  Rejection Reason (if rejecting)
                </label>
                <textarea
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide a reason for rejection (required if rejecting)..."
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReject(selectedPet.id)}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  {actionLoading ? 'Rejecting...' : 'Reject'}
                </button>
                <button
                  onClick={() => handleApprove(selectedPet.id)}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  {actionLoading ? 'Approving...' : 'Approve'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodPetApprovals;
