import axios from "axios";
import { baseUrl } from "../../../config/constants";

const handleReportingUpdateResponse = (response, thunkAPI) => {
  if (
    response?.status &&
    response?.data?.id &&
    response?.data?.stepNo != null
  ) {
    return response;
  }

  const responseData =
    response && typeof response === "object" ? response : {};

  return thunkAPI.rejectWithValue({
    response: {
      data: {
        ...responseData,
        message:
          responseData.message ||
          "The reporting update completed without a valid response.",
      },
    },
  });
};

export const getAllReporting = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(
      `${baseUrl}/reportingAndFollowUp/reporting/getAll/light?companyId=${data?.companyId}&pageNo=${data?.page}&noOfRecords=${data?.itemsPerPage}&currentYear=${data?.year}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const getSingleReport = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(`${baseUrl}/reportingAndFollowUp/get${data}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user[0]?.token}`,
      },
    });
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const getSingleReportLite = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(`${baseUrl}/reportingAndFollowUp/getLite${data}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user[0]?.token}`,
      },
    });
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const getInitialSingleReport = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(`${baseUrl}/reportingAndFollowUp/get${data}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user[0]?.token}`,
      },
    });
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const getInitialSingleReportLite = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(`${baseUrl}/reportingAndFollowUp/getLite${data}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user[0]?.token}`,
      },
    });
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const saveReportingDefaultAuditee = async (reportId, auditeeId, token) => {
  const { data } = await axios.post(
    `${baseUrl}/reportingAndFollowUp/${reportId}/default-auditee`,
    null,
    {
      params: { auditeeId },
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!data?.status) {
    throw new Error(data?.message || "Could not save the default auditee.");
  }
};

export const getSingleObservation = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(
      `${baseUrl}/reportingAndFollowUp/singleObservation/v2?reportingId=${data?.reportingId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    if (props.data?.status === false) {
      return thunkAPI.rejectWithValue({ response: { data: props.data } });
    }
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const updateReporting = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/reporting/update/v2`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return handleReportingUpdateResponse(props.data, thunkAPI);
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const submitReportingInFollowUp = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/reporting/update/v2`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return handleReportingUpdateResponse(props.data, thunkAPI);
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const approveReporting = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/reporting/update/v2`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return handleReportingUpdateResponse(props.data, thunkAPI);
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const updateReportingByManagementAuditee = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/reporting/update/v2`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return handleReportingUpdateResponse(props.data, thunkAPI);
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const getAllFollowUp = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.get(
      `${baseUrl}/reportingAndFollowUp/followup/getAll/light?companyId=${data?.companyId}&pageNo=${data?.page}&noOfRecords=${data?.itemsPerPage}&currentYear=${data?.year}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const updateFollowUp = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/followUp/update`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const updateFollowUpByManagement = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/followUp/update`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

//
export const reportingFileUpload = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/reporting/reportingFileAttachments/upload?reportingId=${data?.id}`,
      data?.formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    if (
      !props.data?.status ||
      !props.data?.data?.reportingId ||
      !Array.isArray(props.data?.data?.reportingFileAttachmentsList)
    ) {
      return thunkAPI.rejectWithValue({
        response: {
          data: props.data || {
            message: "The upload completed without a valid response.",
          },
        },
      });
    }
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};
export const reportingFileDelete = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.delete(
      `${baseUrl}/reportingAndFollowUp/reporting/reportingFileAttachments/delete?fileId=${data?.fileId}&reportingId=${data?.reportingId}`,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    if (props.data?.status === false) {
      return thunkAPI.rejectWithValue({ response: { data: props.data } });
    }
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const reportingFeedBack = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let props = await axios.post(
      `${baseUrl}/reportingAndFollowUp/feedBack?reportingId=${data?.reportingId}&feedBackDescription=${data?.description}`,
      null,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user[0]?.token}`,
        },
      }
    );
    return props.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};

export const reportingPDFDownload = async (data, thunkAPI) => {
  try {
    const { user } = thunkAPI.getState().auth;
    let response = await axios.get(
      `${baseUrl}/reportingAndFollowUp/reporting-followup/pdf?reportingAndFollowUpId=${data?.reportingAndFollowUpId}`,
      {
        headers: {
          Authorization: `Bearer ${user[0]?.token}`,
        },
        responseType: "blob",
      }
    );
    // Get current date
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // months are 0-based
    const day = String(today.getDate()).padStart(2, '0');

    // Create filename
    const fileName = `default_pdf_${year}_${month}_${day}.pdf`;

    // Trigger download
    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
};
