import { useCallback, useRef, useState } from 'react';
import { AdminPortalModal } from './components/AdminPortalModal';
import { FacilitiesSection } from './components/FacilitiesSection';
import { FeedbackSection } from './components/FeedbackSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MemberPortalModal } from './components/MemberPortalModal';
import { MobileActionBar } from './components/MobileActionBar';
import { Navbar } from './components/Navbar';
import { PlansSection } from './components/PlansSection';
import { ReviewsGallerySection } from './components/ReviewsGallerySection';
import { ScheduleSection } from './components/ScheduleSection';
import { TrainersSection } from './components/TrainersSection';
import { TrialAndContactSection } from './components/TrialAndContactSection';
import { useGymStore } from './utils/gymStore';

/**
 * Root application shell for The Muscle Garage.
 * Orchestrates all public gym sections, interactive Member Reviews & Feedback,
 * Member Login Portal, and PIN-protected Admin Panel.
 */
export default function App() {
  const trialNameInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPlanInterest, setSelectedPlanInterest] = useState('');
  const [memberPortalOpen, setMemberPortalOpen] = useState(false);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);

  const gymStore = useGymStore();

  const scrollToTrialForm = useCallback(() => {
    const target = document.getElementById('free-trial');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      trialNameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  }, []);

  const handleSelectPlanForTrial = useCallback(
    (planLabel: string) => {
      setSelectedPlanInterest(planLabel);
      scrollToTrialForm();
    },
    [scrollToTrialForm]
  );

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA]">
      <Navbar
        onBookTrialClick={scrollToTrialForm}
        onMemberLoginClick={() => {
          void gymStore.refreshFromSupabase();
          setMemberPortalOpen(true);
        }}
      />

      <main>
        <HeroSection onBookTrialClick={scrollToTrialForm} />
        <FacilitiesSection />
        <PlansSection onSelectPlanForTrial={handleSelectPlanForTrial} />
        <ScheduleSection />
        <TrainersSection />
        <ReviewsGallerySection />
        <FeedbackSection
          reviews={gymStore.reviews}
          requireApproval={gymStore.requireReviewApproval}
          onSubmitReview={gymStore.submitReview}
        />
        <TrialAndContactSection
          nameInputRef={trialNameInputRef}
          selectedPlanInterest={selectedPlanInterest}
          onClearPlanInterest={() => setSelectedPlanInterest('')}
          onEnquirySubmitted={gymStore.addEnquiry}
        />
      </main>

      <Footer
        onAdminLoginClick={() => {
          void gymStore.refreshFromSupabase();
          setAdminPortalOpen(true);
        }}
      />
      <MobileActionBar onBookTrialClick={scrollToTrialForm} />

      <MemberPortalModal
        isOpen={memberPortalOpen}
        onClose={() => setMemberPortalOpen(false)}
        members={gymStore.members}
        authenticateMember={gymStore.authenticateMember}
        refreshFromSupabase={gymStore.refreshFromSupabase}
      />

      <AdminPortalModal
        isOpen={adminPortalOpen}
        onClose={() => setAdminPortalOpen(false)}
        store={gymStore}
      />
    </div>
  );
}
