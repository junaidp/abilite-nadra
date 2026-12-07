import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Collapse, Skeleton } from "@mui/material";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import ViewRichTextEditor from "../../../../../common/view-rich-text-editor/ViewRichTextEditor";
import { setupGetSummarizedObservationSources } from "../../../../../../global-redux/reducers/reports/summarized-report/slice";
import "./SourceObservations.css";

const hasContent = (html) => {
    if (!html) return false;
    const document = new DOMParser().parseFromString(html, "text/html");
    return Boolean(document.body.textContent?.trim() || document.body.querySelector("table"));
};

const toPlainText = (html) => {
    const document = new DOMParser().parseFromString(html, "text/html");
    return document.body.textContent?.trim() || "";
};

const sourceLabel = (source, index) =>
    `Observation ${index + 1} - ${source?.subLocationDescription || "Unknown Sub Location"}`;

const SourceObservation = ({ source, position }) => {
    const copyObservation = useCallback(async () => {
        const html = source?.observationName || "";
        const plainText = toPlainText(html);

        try {
            if (navigator.clipboard?.write && window.ClipboardItem) {
                await navigator.clipboard.write([
                    new window.ClipboardItem({
                        "text/html": new Blob([html], { type: "text/html" }),
                        "text/plain": new Blob([plainText], { type: "text/plain" }),
                    }),
                ]);
            } else {
                await navigator.clipboard.writeText(plainText);
            }
            toast.success("Observation copied");
        } catch {
            try {
                await navigator.clipboard.writeText(plainText);
                toast.success("Observation copied");
            } catch {
                toast.error("Unable to copy observation");
            }
        }
    }, [source]);

    return (
        <section className="source-observation">
            <div className="source-observation__header">
                <strong className="source-observation__position">Observation {position}</strong>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-primary source-observation__copy"
                    onClick={copyObservation}
                    title="Copy observation"
                    aria-label={`Copy observation ${position}`}
                >
                    <i className="fa fa-copy" aria-hidden="true" />
                </button>
            </div>

            <div className="source-observation__section">
                <label>Observation</label>
                {hasContent(source?.observationName) ? (
                    <ViewRichTextEditor
                        key={`observation-${source?.id}`}
                        initialValue={source.observationName}
                    />
                ) : (
                    <p className="source-observation__empty">No observation content</p>
                )}
            </div>

        </section>
    );
};

const SourceObservations = ({ reportId, consolidatedObservationId }) => {
    const dispatch = useDispatch();
    const mountedRef = useRef(true);
    const [expanded, setExpanded] = useState(false);
    const [status, setStatus] = useState("idle");
    const [sources, setSources] = useState([]);
    const [error, setError] = useState("");
    const [primaryId, setPrimaryId] = useState("");
    const [secondaryId, setSecondaryId] = useState("");

    useEffect(() => () => {
        mountedRef.current = false;
    }, []);

    const loadSources = useCallback(async () => {
        setStatus("loading");
        setError("");
        try {
            const response = await dispatch(
                setupGetSummarizedObservationSources({
                    reportId,
                    consolidatedObservationId,
                })
            ).unwrap();

            if (!response?.status || !Array.isArray(response?.data)) {
                throw new Error(response?.message || "Unable to load source observations");
            }

            if (!mountedRef.current) return;
            const loadedSources = response.data;
            setSources(loadedSources);
            setPrimaryId(loadedSources[0]?.id ? String(loadedSources[0].id) : "");
            setSecondaryId(loadedSources[1]?.id ? String(loadedSources[1].id) : "");
            setStatus("success");
        } catch (requestError) {
            if (!mountedRef.current) return;
            setError(
                requestError?.response?.data?.message ||
                requestError?.message ||
                "Unable to load source observations"
            );
            setStatus("error");
        }
    }, [consolidatedObservationId, dispatch, reportId]);

    const toggleSources = useCallback(() => {
        if (expanded) {
            setExpanded(false);
            return;
        }
        setExpanded(true);
        if (status === "idle" || status === "error") {
            loadSources();
        }
    }, [expanded, loadSources, status]);

    const primarySource = useMemo(
        () => sources.find((source) => String(source.id) === primaryId),
        [primaryId, sources]
    );
    const secondarySource = useMemo(
        () => sources.find((source) => String(source.id) === secondaryId),
        [secondaryId, sources]
    );

    const changePrimary = (event) => {
        const nextId = event.target.value;
        setPrimaryId(nextId);
        if (nextId === secondaryId) {
            const replacement = sources.find((source) => String(source.id) !== nextId);
            setSecondaryId(replacement ? String(replacement.id) : "");
        }
    };

    const changeSecondary = (event) => {
        const nextId = event.target.value;
        setSecondaryId(nextId);
        if (nextId === primaryId) {
            const replacement = sources.find((source) => String(source.id) !== nextId);
            setPrimaryId(replacement ? String(replacement.id) : nextId);
        }
    };

    return (
        <div className="source-observations">
            <button
                type="button"
                className="btn btn-outline-primary source-observations__toggle"
                onClick={toggleSources}
                disabled={status === "loading"}
                aria-expanded={expanded}
            >
                <i className={`fa ${expanded ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true" />
                <span>{expanded ? "Hide Source Observations" : "View Source Observations"}</span>
                {status === "success" && <span className="source-observations__count">{sources.length}</span>}
            </button>

            <Collapse in={expanded} timeout={260} unmountOnExit={false}>
                <div className="source-observations__content">
                    {status === "loading" && (
                        <div className="source-observations__skeleton">
                            <Skeleton variant="rounded" height={40} />
                            <div className="source-observations__grid">
                                <Skeleton variant="rounded" height={260} />
                                <Skeleton variant="rounded" height={260} />
                            </div>
                        </div>
                    )}

                    {status === "error" && (
                        <div className="source-observations__error" role="alert">
                            <span>{error}</span>
                            <button type="button" className="btn btn-sm btn-primary" onClick={loadSources}>
                                Retry
                            </button>
                        </div>
                    )}

                    {status === "success" && sources.length === 0 && (
                        <p className="source-observations__empty">No source observations are linked to this finding.</p>
                    )}

                    {status === "success" && sources.length > 0 && (
                        <>
                            <div className="source-observations__toolbar">
                                <div>
                                    <label htmlFor={`primary-source-${consolidatedObservationId}`}>First observation</label>
                                    <select
                                        id={`primary-source-${consolidatedObservationId}`}
                                        className="form-select"
                                        value={primaryId}
                                        onChange={changePrimary}
                                    >
                                        {sources.map((source, index) => (
                                            <option key={source.id} value={source.id}>
                                                {sourceLabel(source, index)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {sources.length > 1 && (
                                    <div>
                                        <label htmlFor={`secondary-source-${consolidatedObservationId}`}>Second observation</label>
                                        <select
                                            id={`secondary-source-${consolidatedObservationId}`}
                                            className="form-select"
                                            value={secondaryId}
                                            onChange={changeSecondary}
                                        >
                                            {sources.map((source, index) => (
                                                <option key={source.id} value={source.id}>
                                                    {sourceLabel(source, index)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className={`source-observations__grid ${sources.length === 1 ? "source-observations__grid--single" : ""}`}>
                                {primarySource && <SourceObservation source={primarySource} position={1} />}
                                {sources.length > 1 && secondarySource && (
                                    <SourceObservation source={secondarySource} position={2} />
                                )}
                            </div>
                        </>
                    )}
                </div>
            </Collapse>
        </div>
    );
};

export default SourceObservations;
