import api from "./api";

// Get all students with optional search and pagination
export const getStudents = async (params = {}) => {
  const response = await api.get("/students", { params });
  return response.data;
};

// Get a single student
export const getStudentById = async (id) => {
  const response = await api.get(`/students/${id}`);
  return response.data;
};

export const getStudentPhotoUploadUrl = async (id, contentType) => {
  const response = await api.post(`/students/${id}/photo/upload-url`, {
    contentType,
  });
  return response.data;
};

export const saveStudentPhoto = async (id, key) => {
  const response = await api.patch(`/students/${id}/photo`, { key });
  return response.data;
};

export const getStudentPhotoViewUrl = async (id) => {
  const response = await api.get(`/students/${id}/photo/view-url`);
  return response.data;
};

// Create a new student
export const createStudent = async (studentData) => {
  const response = await api.post("/students", studentData);
  return response.data;
};

// Update an existing student
export const updateStudent = async (id, studentData) => {
  const response = await api.patch(`/students/${id}`, studentData);
  return response.data;
};

// Delete a student
export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};
