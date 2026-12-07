import { useMemo } from "react";
import Chip from "@mui/material/Chip";
import UpdateRichTextEditor from "../../../../../common/update-rich-text-editor/UpdateRichTextEditor";
import SourceObservations from "./SourceObservations";

/**
 * Displays and allows editing of consolidated audit observations grouped by area.
 * Each observation includes a rich-text editor for key findings and associated sub-location chips.
 */
const ConsolidatedObservation = ({ reportId, editableSummarizedReport, allLocations, onKeyFindingChange }) => {
    // Create a lookup map for sub-location descriptions for quick access
    const subLocationMap = useMemo(() => {
        const map = {};
        allLocations?.forEach((loc) => {
            (loc?.subLocations || []).forEach((subLoc) => {
                map[subLoc.id] = subLoc.description;
            });
        });
        return map;
    }, [allLocations]);

    // Helper to get sub-location description
    const getSubLocationDescription = (id) =>
        subLocationMap[id] || "Unknown Sub-location";

    const sortedConsolidationItems = useMemo(
        () =>
            [...(editableSummarizedReport?.consolidationItemsList || [])].sort((a, b) =>
                (a?.area || "").localeCompare(b?.area || "", undefined, {
                    sensitivity: "base",
                })
            ),
        [editableSummarizedReport?.consolidationItemsList]
    );

    return (
        <div className="mt-3 mb-3">
            {sortedConsolidationItems.map(
                (consolidatedItem, idx) => (
                    <div key={consolidatedItem?.id || idx}>
                        {/* Area Header */}
                        <p className="mb-3 heading fw-bold">
                            Area ({consolidatedItem?.area || "Unnamed Area"})
                        </p>
                        <hr />

                        {/* Consolidated Observations */}
                        {consolidatedItem?.consolidatedObservations?.map(
                            (observation, obsIdx) => (
                                <div key={observation?.id || obsIdx} className="mb-3">
                                    {/* Observation Title */}
                                    <p className="mb-3 heading">
                                        {observation?.observationTitle || "Untitled Observation"}
                                    </p>

                                    {/* Key Findings */}
                                    <div className="row mb-3">
                                        <div className="col-lg-12">
                                            <label>Key Findings/ Recommendation/ Management Comments/ Auditor's Comments</label>
                                            <UpdateRichTextEditor
                                                initialValue={observation?.summaryOfKeyFinding}
                                                onKeyFindingChange={onKeyFindingChange}
                                                consolidatedItemId={consolidatedItem?.id}
                                                consolidatedObservationId={observation?.id}
                                            />
                                        </div>
                                    </div>

                                    <SourceObservations
                                        reportId={reportId}
                                        consolidatedObservationId={observation?.id}
                                    />

                                    {/* Locations */}
                                    <div className="col-lg-12 mb-3">
                                        <label>Locations</label>
                                        <div className="d-flex flex-wrap gap-2">
                                            {observation?.subLocationList?.length ? (
                                                observation.subLocationList.map((subLocation) => (
                                                    <Chip
                                                        key={subLocation?.id}
                                                        label={
                                                            subLocation?.description ||
                                                            getSubLocationDescription(subLocation?.id)
                                                        }
                                                    />
                                                ))
                                            ) : (
                                                <span>No locations available</span>
                                            )}
                                        </div>
                                    </div>
                                    <hr />
                                </div>
                            )
                        )}
                    </div>
                )
            )}
        </div>
    );
};

export default ConsolidatedObservation;
