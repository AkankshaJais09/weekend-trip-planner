import { useState } from "react";
import { Sparkles, MapPin, Star, Clock, CloudSun, AlertTriangle, Calendar, BookmarkCheck, Check, Share2, ArrowRight, CarFront, Hotel, Utensils, Ticket, CircleCheck } from "lucide-react";
import { destinationImages, fallbackDestinationImage } from "../data/destinationImages";

function TripResults({ result, onSaveTrip, savedTripIds = [] }) {
  const [copied, setCopied] = useState(false);
  const [shareNotice, setShareNotice] = useState("");

  if (!result) return null;

  const handleShare = async () => {
    const destination = result.destinations?.[0]?.name || "a weekend getaway";
    const message = `My WeekendEscapes plan: ${destination}${result.profile?.days ? ` for ${result.profile.days} days` : ""}${result.profile?.starting_location ? `, starting from ${result.profile.starting_location}` : ""}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My WeekendEscapes plan", text: message });
        setShareNotice("Plan shared.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        setShareNotice("Plan details copied to clipboard.");
        window.setTimeout(() => setCopied(false), 2500);
      } else {
        setShareNotice("Sharing is not available in this browser.");
      }
    } catch (error) {
      if (error?.name !== "AbortError") setShareNotice("Could not share this plan. Try again.");
    }
  };

  const isAlreadySaved = result.id ? savedTripIds.includes(result.id) : false;

  return (
    <div className="results-container animate-fade-in reveal-on-scroll">
      
      {/* Banner */}
      <div className="results-header-banner">
        <div className="banner-badge">
          <Sparkles size={14} aria-hidden="true" />
          <span>Trip Plan Ready</span>
        </div>
        <h1>{result.message}</h1>
        <p>Based on your budget, timeframe, and interests, here are your recommended weekend getaways.</p>

        <div className="results-actions">
          <button
            className={`btn-save-trip ${isAlreadySaved ? "saved" : ""}`}
            onClick={() => onSaveTrip(result)}
            aria-label={isAlreadySaved ? "Trip saved to My Trips" : "Save trip to My Trips"}
          >
            <BookmarkCheck size={17} aria-hidden="true" />
            <span>{isAlreadySaved ? "Saved to My Trips" : "Save Trip"}</span>
          </button>

          <button className="btn-share-trip" onClick={handleShare} aria-label="Share trip plan">
            {copied ? <Check size={17} aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}
            <span>{copied ? "Details copied" : "Share plan"}</span>
          </button>
        </div>
        {shareNotice && <p className="share-notice" role="status">{shareNotice}</p>}
      </div>

      {/* Destination Grid */}
      {result.destinations?.length ? <div className="results-section">
        <h3 className="section-title"><MapPin size={20} aria-hidden="true" /> Top recommended matches</h3>

        <div className="recommendations-grid">
          {result.destinations?.map((d, index) => {
            const imgUrl = destinationImages[d.name] || fallbackDestinationImage;
            const isWithinBudget = d.cost?.status === "within_budget";

            return (
              <div key={d.name} className="dest-recommendation-card">
                
                {/* Image Header */}
                <div className="dest-img-box">
                    <img src={imgUrl} alt={`Landscape view of ${d.name}`} width="720" height="480" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackDestinationImage; }} />
                  <div className="rank-badge">#{index + 1} Best Match</div>
                  <div className="rating-badge">
                    <Star size={13} fill="#D97706" color="#D97706" aria-hidden="true" />
                    <span>{d.rating}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="dest-card-body">
                  <div className="dest-title-row">
                    <div>
                      <h4>{d.name}</h4>
                      <span className="dest-state"><MapPin size={13} aria-hidden="true" /> {d.state}</span>
                    </div>
                    <span className="travel-hrs-badge">
                      <Clock size={13} aria-hidden="true" /> {d.travel_hours} hrs travel
                    </span>
                  </div>

                  {/* Weather Warning */}
                  {d.weather_warning && (
                    <div className={`weather-box ${d.weather_warning.includes("Rain") ? "rain-warning" : "clear-weather"}`}>
                      {d.weather_warning.includes("Rain") ? <AlertTriangle size={15} aria-hidden="true" /> : <CloudSun size={15} aria-hidden="true" />}
                      <span>{d.weather_warning}</span>
                    </div>
                  )}

                  {/* Cost Breakdown */}
                  {d.cost && (
                    <div className="cost-breakdown-box">
                      <div className="cost-header">
                        <div>
                          <span className="cost-label">Est. Total Cost</span>
                          <h4 className="total-cost-val">₹{d.cost.total?.toLocaleString()}</h4>
                        </div>
                        <span className={`budget-status-pill ${isWithinBudget ? "status-good" : "status-over"}`}>
                          {isWithinBudget ? <><CircleCheck size={14} aria-hidden="true" /> ₹{d.cost.difference?.toLocaleString()} within budget</> : <>₹{d.cost.difference?.toLocaleString()} over budget</>}
                        </span>
                      </div>

                      <div className="cost-grid-items">
                        <div className="cost-item">
                          <span><CarFront size={14} aria-hidden="true" /> Transport</span>
                          <strong>₹{d.cost.transport?.toLocaleString()}</strong>
                        </div>
                        <div className="cost-item">
                          <span><Hotel size={14} aria-hidden="true" /> Stay</span>
                          <strong>₹{d.cost.hotel?.toLocaleString()}</strong>
                        </div>
                        <div className="cost-item">
                          <span><Utensils size={14} aria-hidden="true" /> Food</span>
                          <strong>₹{d.cost.food?.toLocaleString()}</strong>
                        </div>
                        <div className="cost-item">
                          <span><Ticket size={14} aria-hidden="true" /> Activities</span>
                          <strong>₹{d.cost.activities?.toLocaleString()}</strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Activities List */}
                  <div className="activities-row">
                    <span className="act-label">Activities:</span>
                    {d.activities?.map((act) => (
                      <span key={act} className="act-tag">#{act}</span>
                    ))}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div> : <div className="no-results-panel" role="status"><h3>No destinations matched this trip</h3><p>Try a longer travel window or choose a different mix of activities, then generate a new plan.</p></div>}

      {/* Itinerary Timeline */}
      {result.itinerary && result.itinerary.length > 0 && (
        <div className="results-section itinerary-section">
          <h3 className="section-title"><Calendar size={18} aria-hidden="true" /> Customized Day-by-Day Itinerary</h3>

          <div className="timeline-wrapper">
            {result.itinerary.map((day) => (
              <div key={day.day} className="timeline-day-card">
                <div className="day-number-badge">Day {day.day}</div>
                <div className="day-info-box">
                  <h4><MapPin size={16} aria-hidden="true" /> {day.destination}</h4>
                  <div className="day-activities-list">
                    {day.activities?.map((act, i) => (
                      <div key={i} className="day-act-chip">
                        <ArrowRight size={14} className="act-arrow" aria-hidden="true" />
                        <span>{act.charAt(0).toUpperCase() + act.slice(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default TripResults;
