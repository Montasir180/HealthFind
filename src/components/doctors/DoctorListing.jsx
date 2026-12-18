"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  ChevronDown,
  Stethoscope,
  X,
} from "lucide-react";
import DoctorCard from "./DoctorCard";

const doctors = [
  {
    id: 1,
    name: "Dr. Sarah Ahmed",
    specialty: "Cardiologist",
    department: "Cardiology",
    location: "Dhaka",
    experience: 12,
    fee: 1200,
    rating: 4.9,
    reviews: 124,
    image: "/Smiling Doctor with Stethoscope.png",
    available: true,
  },
  {
    id: 2,
    name: "Dr. Rahman Khan",
    specialty: "Neurologist",
    department: "Neurology",
    location: "Chittagong",
    experience: 10,
    fee: 1000,
    rating: 4.8,
    reviews: 98,
    image: "/Smiling Doctor with Stethoscope 2.png",
    available: true,
  },
  {
    id: 3,
    name: "Dr. Nusrat Jahan",
    specialty: "Pediatrician",
    department: "Pediatrics",
    location: "Dhaka",
    experience: 8,
    fee: 800,
    rating: 4.7,
    reviews: 86,
    image: "/Smiling Doctor with Stethoscope 3.png",
    available: false,
  },
  {
    id: 4,
    name: "Dr. Mahmud Hasan",
    specialty: "Orthopedic Surgeon",
    department: "Orthopedics",
    location: "Sylhet",
    experience: 15,
    fee: 1500,
    rating: 4.9,
    reviews: 156,
    image: "/Smiling Doctor with Stethoscope 4.png",
    available: true,
  },
  {
    id: 5,
    name: "Dr. Ayesha Karim",
    specialty: "Cardiologist",
    department: "Cardiology",
    location: "Dhaka",
    experience: 9,
    fee: 900,
    rating: 4.6,
    reviews: 75,
    image: "/Smiling Doctor with Stethoscope.png",
    available: true,
  },
  {
    id: 6,
    name: "Dr. Imran Hossain",
    specialty: "Neurologist",
    department: "Neurology",
    location: "Rajshahi",
    experience: 11,
    fee: 1100,
    rating: 4.8,
    reviews: 112,
    image: "/Smiling Doctor with Stethoscope 2.png",
    available: true,
  },
];

const departments = [
  "All Departments",
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Ophthalmology",
  "General Medicine",
];

const locations = [
  "All Locations",
  "Dhaka",
  "Chittagong",
  "Sylhet",
  "Rajshahi",
];

export default function DoctorListing() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [location, setLocation] = useState("All Locations");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);

  const doctorsPerPage = 4;

  const filteredDoctors = useMemo(() => {
    let result = doctors.filter((doctor) => {
      const matchesSearch =
        doctor.name.toLowerCase().includes(search.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(search.toLowerCase());

      const matchesDepartment =
        department === "All Departments" ||
        doctor.department === department;

      const matchesLocation =
        location === "All Locations" || doctor.location === location;

      const matchesMinFee =
        minFee === "" || doctor.fee >= Number(minFee);

      const matchesMaxFee =
        maxFee === "" || doctor.fee <= Number(maxFee);

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesLocation &&
        matchesMinFee &&
        matchesMaxFee
      );
    });

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "experience") {
      result.sort((a, b) => b.experience - a.experience);
    } else if (sort === "fee-low") {
      result.sort((a, b) => a.fee - b.fee);
    } else if (sort === "fee-high") {
      result.sort((a, b) => b.fee - a.fee);
    }

    return result;
  }, [search, department, location, minFee, maxFee, sort]);

  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);

  const currentDoctors = filteredDoctors.slice(
    (page - 1) * doctorsPerPage,
    page * doctorsPerPage
  );

  function resetFilters() {
    setSearch("");
    setDepartment("All Departments");
    setLocation("All Locations");
    setMinFee("");
    setMaxFee("");
    setSort("recommended");
    setPage(1);
  }

  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      {/* Page Header */}
      <section className="bg-[#E0F2FE] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-[#123EAD]">
            <Stethoscope size={16} />
            Find Your Specialist
          </div>

          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-[#102A56] md:text-5xl">
            Find the Right Doctor for Your Health
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Explore healthcare professionals and find the right specialist
            for your needs.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1440px] px-6 py-12 md:px-10">
        {/* Search */}
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search doctor name or specialty..."
                value={search}
                onChange={(e) => updateFilter(setSearch, e.target.value)}
                className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              onClick={() => setPage(1)}
              className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#123EAD] px-8 font-semibold text-white transition hover:bg-[#102A56]"
            >
              <Search size={18} />
              Search Doctors
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Sidebar Filters */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-7 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#102A56]">
                <SlidersHorizontal size={19} />
                Filters
              </h2>

              <button
                onClick={resetFilters}
                className="text-sm font-medium text-[#123EAD] hover:underline"
              >
                Reset
              </button>
            </div>

            {/* Department */}
            <div className="mb-7">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Department
              </label>

              <div className="relative">
                <select
                  value={department}
                  onChange={(e) =>
                    updateFilter(setDepartment, e.target.value)
                  }
                  className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm text-slate-700 outline-none focus:border-[#123EAD]"
                >
                  {departments.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* Location */}
            <div className="mb-7">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Location
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={location}
                  onChange={(e) =>
                    updateFilter(setLocation, e.target.value)
                  }
                  className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none focus:border-[#123EAD]"
                >
                  {locations.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Consultation Fee */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Consultation Fee (৳)
              </label>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minFee}
                  onChange={(e) => updateFilter(setMinFee, e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-[#123EAD]"
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxFee}
                  onChange={(e) => updateFilter(setMaxFee, e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-[#123EAD]"
                />
              </div>
            </div>
          </aside>

          {/* Doctor Results */}
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-[#102A56]">
                  Available Doctors
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Showing {currentDoctors.length} of {filteredDoctors.length} doctors
                </p>
              </div>

              <select
                value={sort}
                onChange={(e) => updateFilter(setSort, e.target.value)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-[#123EAD]"
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rated</option>
                <option value="experience">Most Experienced</option>
                <option value="fee-low">Fee: Low to High</option>
                <option value="fee-high">Fee: High to Low</option>
              </select>
            </div>

            {/* Active Filters */}
            {(department !== "All Departments" ||
              location !== "All Locations" ||
              minFee ||
              maxFee) && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="text-sm text-slate-500">Active filters:</span>

                {[department, location].filter(
                  (item) =>
                    item !== "All Departments" && item !== "All Locations"
                ).map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#123EAD]"
                  >
                    {item}
                    <X size={13} />
                  </span>
                ))}
              </div>
            )}

            {/* Cards */}
            <div className="grid gap-5 xl:grid-cols-2">
              {currentDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            {/* Empty State */}
            {filteredDoctors.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <Search className="mx-auto mb-4 text-slate-400" size={35} />

                <h3 className="text-lg font-semibold text-[#102A56]">
                  No doctors found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-xl bg-[#123EAD] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102A56]"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setPage(index + 1)}
                    className={`h-10 w-10 rounded-lg text-sm font-semibold transition ${
                      page === index + 1
                        ? "bg-[#123EAD] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-[#123EAD]"
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}