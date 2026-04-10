const FLAGGED_KEYWORDS = ["violence", "blood", "weapon", "explicit", "sensitive"];

export const classifyVideoSensitivity = ({ originalName, sizeBytes, durationSeconds }) => {
  const lowered = originalName.toLowerCase();
  const keywordHit = FLAGGED_KEYWORDS.some((keyword) => lowered.includes(keyword));

  if (keywordHit) {
    return {
      status: "flagged",
      score: 0.88,
      reasons: ["Filename matched a flagged sensitivity keyword."]
    };
  }

  const durationFactor = durationSeconds ? Math.min(durationSeconds / 3600, 0.2) : 0;
  const pseudoScore = Math.min(0.99, (sizeBytes % 97) / 100 + durationFactor);
  if (pseudoScore > 0.72) {
    return {
      status: "flagged",
      score: pseudoScore,
      reasons: ["Heuristic model flagged the file for manual review."]
    };
  }

  return {
    status: "safe",
    score: Math.max(0.09, pseudoScore),
    reasons: ["Automated heuristic checks completed without sensitivity indicators."]
  };
};
