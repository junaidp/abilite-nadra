import React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Autocomplete,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  TextField,
} from "@mui/material";
import { toast } from "react-toastify";
import { saveReportingDefaultAuditee } from "../../../../../global-redux/reducers/reporting/thunk";

import {
  resetReportingAddSuccess,
  setupUpdateReporting,
  setupGetInitialSingleReportLite,
  setupGetSingleObservation,
  resetReports,
  setupReportingPDFDownload
} from "../../../../../global-redux/reducers/reporting/slice";

import {
  changeActiveLink,
  InitialLoadSidebarActiveLink,
} from "../../../../../global-redux/reducers/common/slice";

import { setupGetAllUsers } from "../../../../../global-redux/reducers/settings/user-management/slice";

import AccordianItem from "./component/accordian-item/AccordianItem";
import FirstApproveReportingDialog from "./component/approve-dialogs/FirstApprove";
import SecondApproveReportingDialog from "./component/approve-dialogs/SecondApprove";
import SubmitDialog from "./component/submit-dialog";

import ModalWrapper from "../../../../common/model-wrap";

import FeedBackDialog from "../../components/FeedBackDialog";
import ViewFirstFeedBackDialog from "../../components/FirstFeedBack";
import ViewSecondFeedBackDialog from "../../components/SecondFeedBack";

import { decryptString, getStepStatusLabel } from "../../../../../config/helper";
import {
  buildManagementResponseUpdate,
  buildReportingDetailsUpdate,
} from "../../reportingUpdatePayload";

const emptyFilters = { location: [], title: [], area: [], status: [] };

const ReportingParticulars = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  // --- Extract and decrypt params ---
  const { id } = useParams();
  const reportingId = decryptString(id);
  const focusedObservationParam = searchParams.get("observation");
  const focusedObservationId = React.useMemo(() => {
    if (!focusedObservationParam) return null;
    const value = Number(decryptString(focusedObservationParam));
    return Number.isFinite(value) && value > 0 ? value : null;
  }, [focusedObservationParam]);

  // --- Global state ---
  const { user } = useSelector((state) => state?.auth);
  const { company } = useSelector((state) => state?.common);
  const {
    singleReport,
    loading,
    reportingAddSuccess,
    initialLoading,
    approveAddSuccess
  } = useSelector((state) => state?.reporting);
  const { allUsers } = useSelector((state) => state?.settingsUserManagement);

  // --- Local state ---
  const [report, setReport] = React.useState([]);
  const [openAccordionId, setOpenAccordionId] = React.useState(null);
  const [viewFeedBackItem, setViewFeedBackItem] = React.useState({});
  const [viewFirstFeedBackDialog, setViewFirstFeedBackDialog] =
    React.useState(false);
  const [viewSecondFeedBackDialog, setViewSecondFeedBackDialog] =
    React.useState(false);
  const [currentApproveItem, setCurrentApproveItem] = React.useState({});
  const [firstApproveDialog, setFirstApproveDialog] = React.useState(false);
  const [secondApproveDialog, setSecondApproveDialog] = React.useState(false);
  const [feedBackDialog, setFeedBackDialog] = React.useState(false);
  const [currentReportingAndFollowUpId, setCurrentReportingAndFollowUpId] =
    React.useState("");
  const [showSubmitDialog, setShowSubmitDialog] = React.useState(false);
  const [currentSubmittedItem, setShowCurrentSubmittedItem] = React.useState(
    {}
  );
  const [loadingObservationIds, setLoadingObservationIds] = React.useState({});
  const [loadedObservationIds, setLoadedObservationIds] = React.useState({});
  const [page, setPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);
  const [filters, setFilters] = React.useState(emptyFilters);
  const [savedDefault, setSavedDefault] = React.useState(null);
  const [defaultSelection, setDefaultSelection] = React.useState(null);
  const [savingDefault, setSavingDefault] = React.useState(false);
  const [auditeeDrafts, setAuditeeDrafts] = React.useState({});
  const focusedObservationHandledRef = React.useRef(null);
  const focusedObservationScrolledRef = React.useRef(null);


  const isManagementAuditee =
    user[0]?.userId?.employeeid?.userHierarchy === "Management_Auditee";

  const currentUserId = user[0]?.userId?.id || user[0]?.id;

  const getReportingAuditeeId = React.useCallback(
    (item) => item?.auditeeId ?? item?.auditee?.id,
    []
  );

  const managementAuditees = React.useMemo(
    () => allUsers?.filter(u => u?.employeeid?.userHierarchy === "Management_Auditee"),
    [allUsers]
  );

  const currentReportingList = React.useMemo(
    () => report?.reportingList || [],
    [report?.reportingList]
  );
  const savedDefaultId = savedDefault?.reportingId === reportingId
    ? savedDefault.id
    : report?.defaultAuditeeId;
  const selectedDefaultId = defaultSelection?.reportingId === reportingId
    ? defaultSelection.id
    : savedDefaultId;
  const defaultAuditee = managementAuditees?.find(
    (auditee) => Number(auditee.id) === Number(savedDefaultId)
  );
  const canViewDefault = !isManagementAuditee
    && Number(report?.id) === Number(reportingId)
    && report?.canEditDefaultAuditee;
  const canEditDefault = canViewDefault
    && currentReportingList.some((item) => Number(item.stepNo) < 4);

  const handleAuditeeChange = React.useCallback((observationId, auditee) => {
    setAuditeeDrafts((previous) => ({
      ...previous,
      [observationId]: { reportingId, auditee },
    }));
  }, [reportingId]);

  const handleSaveDefault = async () => {
    if (!canEditDefault || !selectedDefaultId || savingDefault) return;
    setSavingDefault(true);
    try {
      await saveReportingDefaultAuditee(reportingId, selectedDefaultId, user[0]?.token);
      setSavedDefault({ reportingId, id: selectedDefaultId });
      setDefaultSelection(null);
      toast.success("Default auditee saved.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || "Could not save the default auditee.");
    } finally {
      setSavingDefault(false);
    }
  };

  const withAuditeePrefill = (item) => {
    if (isManagementAuditee || Number(item.stepNo) >= 4 || getReportingAuditeeId(item) > 0 || item.auditee) {
      return item;
    }
    const draft = auditeeDrafts[item.id];
    const auditee = draft?.reportingId === reportingId
      ? draft.auditee
      : canViewDefault ? defaultAuditee : null;
    return auditee ? { ...item, auditee } : item;
  };
  const filterFields = React.useMemo(() => {
    const statusLabel = (stepNo) => getStepStatusLabel(Number(stepNo), user[0]);
    const locationNames = new Map(
      (singleReport?.subLocationList || []).map(({ id, description }) => [
        String(id), description,
      ])
    );
    const savedItems = new Map(
      (singleReport?.reportingList || []).map((item) => [item.id, item])
    );
    return [
      {
        key: "location",
        label: "Location",
        value: (item) => locationNames.get(String(item.subLocation)),
      },
      {
        key: "title",
        label: "Title",
        value: (item) => (savedItems.get(item.id) ?? item).observationTitle?.trim(),
      },
      {
        key: "area",
        label: "Area",
        value: (item) => (savedItems.get(item.id) ?? item).area?.trim(),
      },
      {
        key: "status",
        label: "Status",
        options: [0, 2, 3, 4].map(statusLabel),
        value: (item) => statusLabel(item.stepNo),
      },
    ];
  }, [singleReport?.subLocationList, singleReport?.reportingList, user]);
  const filterOptions = React.useMemo(() => filterFields.map(({ options, value }) => (
    options ?? Array.from(
      new Set(currentReportingList.map(value).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b))
  )), [currentReportingList, filterFields]);
  const filteredReportingList = React.useMemo(() => currentReportingList.filter((item) =>
    filterFields.every(({ key, value }) =>
      filters[key].length === 0 || filters[key].includes(value(item))
    )
  ), [currentReportingList, filterFields, filters]);
  const pageCount = Math.ceil(filteredReportingList.length / itemsPerPage);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const paginatedReportingList = React.useMemo(() => filteredReportingList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  ), [filteredReportingList, currentPage, itemsPerPage]);

  const updateFilters = (updatedFilters) => {
    setFilters(updatedFilters);
    setPage(1);
  };

  React.useEffect(() => {
    setPage(1);
    setFilters(emptyFilters);
    setLoadingObservationIds({});
    setLoadedObservationIds({});
  }, [reportingId]);

  const hasObservationDetails = React.useCallback(
    (item) =>
      item &&
      Object.prototype.hasOwnProperty.call(item, "auditee"),
    []
  );

  const fetchObservationDetails = React.useCallback(
    async (item) => {
      const itemId = item?.id;

      if (
        !itemId ||
        loadingObservationIds[itemId] ||
        (loadedObservationIds[itemId] && hasObservationDetails(item))
      ) {
        return;
      }

      setLoadingObservationIds((prev) => ({ ...prev, [itemId]: true }));

      try {
        await dispatch(setupGetSingleObservation({ reportingId: itemId })).unwrap();
        setLoadedObservationIds((prev) => ({ ...prev, [itemId]: true }));
      } catch {
        setLoadedObservationIds((prev) => ({ ...prev, [itemId]: false }));
      } finally {
        setLoadingObservationIds((prev) => ({ ...prev, [itemId]: false }));
      }
    },
    [
      dispatch,
      hasObservationDetails,
      loadedObservationIds,
      loadingObservationIds,
    ]
  );

  React.useEffect(() => {
    if (!focusedObservationId || !filteredReportingList.length) return;

    const focusKey = `${reportingId}-${focusedObservationId}`;
    if (focusedObservationHandledRef.current === focusKey) return;

    const itemIndex = filteredReportingList.findIndex(
      (item) => Number(item?.id) === focusedObservationId
    );
    if (itemIndex < 0) return;

    const focusedItem = filteredReportingList[itemIndex];
    focusedObservationHandledRef.current = focusKey;
    setPage(Math.floor(itemIndex / itemsPerPage) + 1);
    setOpenAccordionId(focusedItem.id);
    fetchObservationDetails(focusedItem);
  }, [
    filteredReportingList,
    fetchObservationDetails,
    focusedObservationId,
    itemsPerPage,
    reportingId,
  ]);

  React.useEffect(() => {
    if (!focusedObservationId || Number(openAccordionId) !== focusedObservationId) return;
    if (!paginatedReportingList.some((item) => Number(item?.id) === focusedObservationId)) return;

    const focusKey = `${reportingId}-${focusedObservationId}`;
    if (focusedObservationScrolledRef.current === focusKey) return;
    focusedObservationScrolledRef.current = focusKey;

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const accordion = document.getElementById(`reporting-observation-${focusedObservationId}`);
        accordion?.scrollIntoView({ behavior: "smooth", block: "start" });
        accordion?.querySelector(".accordion-button")?.focus({ preventScroll: true });
      });
    });
  }, [focusedObservationId, openAccordionId, paginatedReportingList, reportingId]);

  const handleChangeItemsPerPage = React.useCallback((event) => {
    setPage(1);
    setItemsPerPage(Number(event.target.value));
  }, []);


  /**
   * -----------------------------
   * State Update Handlers
   * -----------------------------
   * These handle local state updates (e.g., form changes inside reporting list).
   */
  const handleChange = React.useCallback((event, id) => {
    setReport((prev) => ({
      ...prev,
      reportingList: prev?.reportingList?.map((report) =>
        Number(report?.id) === Number(id)
          ? { ...report, [event.target.name]: event.target.value }
          : report
      ),
    }));
  }, []);

  const handleObservationChange = React.useCallback((id, content) => {
    setReport((prev) => ({
      ...prev,
      reportingList: prev?.reportingList?.map((report) =>
        Number(report?.id) === Number(id)
          ? { ...report, observationName: content }
          : report
      ),
    }));
  }, []);

  const handleManagementCommentsChange = React.useCallback((id, content) => {
    setReport((prev) => ({
      ...prev,
      reportingList: prev?.reportingList?.map((report) =>
        Number(report?.id) === Number(id)
          ? { ...report, managementComments: content }
          : report
      ),
    }));
  }, []);

  /**
   * -----------------------------
   * Save Handlers (Step 1 - Step 4)
   * -----------------------------
   * Each handler is responsible for validating inputs
   * before saving or moving the report to the next step.
   */
  const handleSaveToStep1 = React.useCallback(
    (item) => {
      if (!loading) {
        const nextStep =
          item?.observationTitle &&
          item?.area &&
          item?.observationName &&
          item?.implicationRating &&
          Number(item?.implicationRating) !== 0 &&
          item?.implication &&
          item?.recommendedActionStep &&
          item?.auditee?.name
            ? 1
            : 0;
        dispatch(
          setupUpdateReporting(buildReportingDetailsUpdate(item, nextStep))
        );
      }
    },
    [dispatch, loading]
  );
  const handleSaveStep1 = React.useCallback(
    (item) => {
      if (!loading) {
        dispatch(
          setupUpdateReporting(buildReportingDetailsUpdate(item))
        );
      }
    },
    [dispatch, loading]
  );
  const handleSaveToStep2 = React.useCallback((item) => {
    if (
      !item?.observationTitle ||
      !item?.observationName ||
      !item?.implicationRating ||
      Number(item?.implicationRating) === 0 ||
      !item?.implication ||
      !item?.recommendedActionStep ||
      !item?.auditee?.name
    ) {
      toast.error(
        "Fields missing. Please fill them first and then approve the observation"
      );
      return;
    }
    setCurrentApproveItem(item);
    setFirstApproveDialog(true);
  }, []);

  const handleSaveStep2 = React.useCallback(
    (item) => {
      if (!loading) {
        dispatch(
          setupUpdateReporting(
            Number(item?.stepNo) === 2
              ? buildManagementResponseUpdate(item)
              : buildReportingDetailsUpdate(item)
          )
        );
      }
    },
    [dispatch, loading]
  );
  const handleSaveToStep4 = React.useCallback((item) => {
    setCurrentApproveItem(item);
    setSecondApproveDialog(true);
  }, []);

  /**
   * -----------------------------
   * Editability Check
   * -----------------------------
   * Determines if the current user is allowed to edit a section.
   */
  const handleAllowEditSection1 = React.useCallback(
    (item) => {
      let allowEdit = false;

      if (Number(item?.stepNo) === 0) {
        allowEdit = true;
      }

      if (
        Number(item?.stepNo) === 1 &&
        (user[0]?.userId?.employeeid?.userHierarchy === "IAH" ||
          Number(user[0]?.userId?.id) ===
          Number(singleReport?.resourceAllocation?.backupHeadOfInternalAudit?.id) ||
          Number(user[0]?.userId?.id) ===
          Number(singleReport?.resourceAllocation?.proposedJobApprover?.id))
      ) {
        allowEdit = true;
      }

      return allowEdit;
    },
    [singleReport, user]
  );

  function handleGeneratePDF() {
    if (loading) return;
    dispatch(setupReportingPDFDownload({ reportingAndFollowUpId: reportingId }));
  }

  /**
   * -----------------------------
   * Effects
   * -----------------------------
   * Handle side effects like fetching reports, handling success states,
   * and resetting redux slices.
   */

  // Refresh only the item changed by feedback.
  React.useEffect(() => {
    if (reportingAddSuccess) {
      if (currentReportingAndFollowUpId) {
        dispatch(
          setupGetSingleObservation({
            reportingId: Number(currentReportingAndFollowUpId),
          })
        );
      }
      dispatch(resetReportingAddSuccess());
    }
  }, [
    currentReportingAndFollowUpId,
    dispatch,
    reportingAddSuccess,
  ]);

  React.useEffect(() => {
    if (approveAddSuccess) {
      dispatch(resetReportingAddSuccess());
    }
  }, [approveAddSuccess, company, dispatch, reportingId, user]);

  // Sync local state when report data changes
  React.useEffect(() => {
    const isEmptyObject =
      Object.keys(singleReport).length === 0 &&
      singleReport.constructor === Object;

    if (!isEmptyObject && reportingId) {
      if (user[0]?.userId?.employeeid?.userHierarchy !== "Management_Auditee") {
        setReport(singleReport);
      } else {
        // For management auditee, show only step 2+ reports assigned to them.
        setReport({
          ...singleReport,
          reportingList: singleReport?.reportingList?.filter(
            (all) =>
              Number(all?.stepNo) >= 2 &&
              Number(getReportingAuditeeId(all)) === Number(currentUserId)
          ),
        });
      }
    }
  }, [
    currentUserId,
    getReportingAuditeeId,
    singleReport,
    reportingId,
    user,
  ]);

  // Initial load -> fetch single report + users
  React.useEffect(() => {
    const companyId = user[0]?.company?.find(
      (item) => item?.companyName === company
    )?.id;

    if (companyId) {
        dispatch(
          setupGetInitialSingleReportLite(
            `?reportingAndFollowUpId=${Number(reportingId)}`
          )
        );

      // Delay fetching users slightly (API sequencing)
      setTimeout(() => {
        dispatch(setupGetAllUsers({ shareWith: true }));
      }, 800);
    }
  }, [company, dispatch, reportingId, user]);

  // Redirect if no reportingId
  React.useEffect(() => {
    if (!reportingId) {
      navigate("/audit/reportings");
    }
  }, [reportingId, navigate]);

  // Sidebar active link setup
  React.useEffect(() => {
    dispatch(changeActiveLink("li-reporting"));
    dispatch(InitialLoadSidebarActiveLink("li-reporting-and-followup"));

    return () => {
      dispatch(resetReports());
    };
  }, [dispatch]);


  return (
    <div>
      {/* ---------------------------
        Dialog Modals
        --------------------------- */}
      {showSubmitDialog && (
        <ModalWrapper>
          <SubmitDialog
            setShowSubmitDialog={setShowSubmitDialog}
            item={currentSubmittedItem}
          />
        </ModalWrapper>
      )}

      {firstApproveDialog && (
        <ModalWrapper>
          <FirstApproveReportingDialog
            setFirstApproveDialog={setFirstApproveDialog}
            currentApproveItem={currentApproveItem}
          />
        </ModalWrapper>
      )}

      {secondApproveDialog && (
        <ModalWrapper>
          <SecondApproveReportingDialog
            setSecondApproveDialog={setSecondApproveDialog}
            currentApproveItem={currentApproveItem}
          />
        </ModalWrapper>
      )}

      {feedBackDialog && (
        <div className="model-parent">
          <div className="model-wrap">
            <FeedBackDialog
              setFeedBackDialog={setFeedBackDialog}
              currentReportingAndFollowUpId={currentReportingAndFollowUpId}
            />
          </div>
        </div>
      )}

      {viewFirstFeedBackDialog && (
        <div className="model-parent">
          <div className="model-wrap">
            <ViewFirstFeedBackDialog
              setViewFirstFeedBackDialog={setViewFirstFeedBackDialog}
              viewFeedBackItem={viewFeedBackItem}
            />
          </div>
        </div>
      )}

      {viewSecondFeedBackDialog && (
        <div className="model-parent">
          <div className="model-wrap">
            <ViewSecondFeedBackDialog
              setViewSecondFeedBackDialog={setViewSecondFeedBackDialog}
              viewFeedBackItem={viewFeedBackItem}
            />
          </div>
        </div>
      )}

      {/* ---------------------------
        Loading & Error States
        --------------------------- */}
      {initialLoading ? (
        <div className="my-3">
          <CircularProgress />
        </div>
      ) : !Object.keys(singleReport).length ? (
        "Reporting Not Found"
      ) : (
        <>
          {/* ---------------------------
            Page Header
            --------------------------- */}
          <header className="section-header my-3 align-items-center text-start d-flex justify-content-between">
            <div className="align-items-center text-start d-flex">
              <a
                className="text-primary"
                onClick={() =>
                  user[0]?.userId?.employeeid?.userHierarchy ===
                    "Management_Auditee"
                    ? navigate("/audit/dashboard?tab=reporting")
                    : navigate("/audit/reportings")
                }
              >
                <i className="fa fa-arrow-left text-primary fs-5 pe-3"></i>
              </a>
              <div className="mb-0 heading">Reporting</div>
            </div>

            <div>
              <button className={`btn btn-primary ${loading && "disabled"}`} onClick={handleGeneratePDF}>
                {loading ? "Downloading..." : "Generate PDF"}
              </button>
            </div>
          </header>

          {/* ---------------------------
            Report Details
            --------------------------- */}
          <div className="row px-4">
            <div className="col-md-12">
              <hr />
              <div className="mb-0">{report?.title}</div>
              {canViewDefault && (
                <div className="d-flex align-items-center flex-wrap gap-2 mt-3">
                  <FormControl size="small" sx={{ minWidth: 240 }} disabled={!canEditDefault || savingDefault}>
                    <InputLabel id="default-auditee-label">Default auditee</InputLabel>
                    <Select
                      labelId="default-auditee-label"
                      label="Default auditee"
                      value={(canEditDefault ? selectedDefaultId : savedDefaultId) ?? ""}
                      onChange={(event) => setDefaultSelection({ reportingId, id: event.target.value })}
                    >
                      {savedDefaultId && !defaultAuditee && (
                        <MenuItem value={savedDefaultId} disabled>
                          {report.defaultAuditeeName || `User ${savedDefaultId}`}
                        </MenuItem>
                      )}
                      {managementAuditees?.map((auditee) => (
                        <MenuItem key={auditee.id} value={auditee.id}>{auditee.name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!canEditDefault || savingDefault || !selectedDefaultId || Number(selectedDefaultId) === Number(savedDefaultId)}
                    onClick={handleSaveDefault}
                  >
                    {savingDefault ? "Saving..." : "Save default"}
                  </button>
                </div>
              )}

              {currentReportingList.length > 0 && (
                <div className="d-flex flex-wrap align-items-start gap-2 mt-3">
                  {filterFields.map(({ key, label }, index) => (
                    <Autocomplete
                      key={key}
                      multiple
                      disableCloseOnSelect
                      limitTags={1}
                      size="small"
                      sx={{ flex: "1 1 200px", minWidth: 0 }}
                      options={filterOptions[index]}
                      value={filters[key]}
                      onChange={(_, values) => updateFilters({ ...filters, [key]: values })}
                      renderInput={(params) => <TextField {...params} label={label} />}
                    />
                  ))}
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={Object.values(filters).every((values) => values.length === 0)}
                    onClick={() => updateFilters(emptyFilters)}
                  >
                    Clear filters
                  </button>
                </div>
              )}

              <div className="row mt-3">
                <div className="col-lg-12">
                  <div className="accordion" id="accordionFlushExample">
                    {filteredReportingList.length === 0
                      ? (currentReportingList.length === 0
                        ? "No Reporting List Found"
                        : "No observations match the selected filters.")
                      : paginatedReportingList.map((item, index) => (
                        <AccordianItem
                          key={item?.id || index}
                          item={withAuditeePrefill(item)}
                          onAuditeeChange={handleAuditeeChange}
                          handleChange={handleChange}
                          loading={loading}
                          allUsers={managementAuditees}
                          singleReport={singleReport}
                          reportingId={reportingId}
                          setReport={setReport}
                          handleSaveToStep1={handleSaveToStep1}
                          handleSaveToStep2={handleSaveToStep2}
                          handleSaveStep2={handleSaveStep2}
                          handleSaveToStep4={handleSaveToStep4}
                          handleObservationChange={handleObservationChange}
                          handleManagementCommentsChange={
                            handleManagementCommentsChange
                          }
                          setCurrentReportingAndFollowUpId={
                            setCurrentReportingAndFollowUpId
                          }
                          setFeedBackDialog={setFeedBackDialog}
                          handleAllowEditSection1={handleAllowEditSection1}
                          setViewFirstFeedBackDialog={
                            setViewFirstFeedBackDialog
                          }
                          setViewSecondFeedBackDialog={
                            setViewSecondFeedBackDialog
                          }
                          setViewFeedBackItem={setViewFeedBackItem}
                          handleSaveStep1={handleSaveStep1}
                          setShowSubmitDialog={setShowSubmitDialog}
                          setShowCurrentSubmittedItem={
                            setShowCurrentSubmittedItem
                          }
                          isOpen={Number(openAccordionId) === Number(item?.id)}
                          detailsLoading={Boolean(loadingObservationIds[item?.id])}
                          detailsLoaded={
                            (Boolean(loadedObservationIds[item?.id]) &&
                              hasObservationDetails(item))
                          }
                          onToggle={() => {
                            const willOpen =
                              Number(openAccordionId) !== Number(item?.id);
                            setOpenAccordionId((prev) =>
                              Number(prev) === Number(item?.id) ? null : item?.id
                            );
                            if (willOpen) {
                              fetchObservationDetails(item);
                            }
                          }}
                        />
                      ))}
                  </div>
                  {filteredReportingList.length > 0 && (
                    <div className="row mt-3">
                      <div className="col-lg-6 mb-4">
                        <Pagination
                          count={pageCount}
                          page={currentPage}
                          onChange={(_, value) => setPage(value)}
                        />
                      </div>

                      <div className="col-lg-6 mb-4 d-flex justify-content-end">
                        <FormControl sx={{ minWidth: 200 }} size="small">
                          <InputLabel id="reporting-particulars-items-per-page-label">
                            Items Per Page
                          </InputLabel>
                          <Select
                            labelId="reporting-particulars-items-per-page-label"
                            id="reporting-particulars-items-per-page"
                            label="Items Per Page"
                            value={itemsPerPage}
                            onChange={handleChangeItemsPerPage}
                          >
                            <MenuItem value={10}>10</MenuItem>
                            <MenuItem value={20}>20</MenuItem>
                            <MenuItem value={50}>50</MenuItem>
                            <MenuItem value={100}>100</MenuItem>
                          </Select>
                        </FormControl>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

};

export default ReportingParticulars;
