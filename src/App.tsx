import { useState } from 'react';
import { Footer } from './components/Footer';
import { AppView, Header } from './components/Header';
import { PasteScreen } from './components/PasteScreen';
import { ReadmeView } from './components/ReadmeView';
import { ReviewWorkspace } from './components/ReviewWorkspace';
import { TestFormView } from './components/TestFormView';
import { SampleRequest } from './data/samples';
import {
  analyzeProjectRequest,
  applyClientReplyToResult,
  deleteFindingInResult,
  updateFindingLabelInResult,
  validateInput,
} from './engine/extractor';
import { AnalysisResult, CategoryId, FindingLabel, InputWarning } from './types/brief';

export default function App() {
  const [view, setView] = useState<AppView>('paste');
  const [rawText, setRawText] = useState('');
  const [pasteWarnings, setPasteWarnings] = useState<InputWarning[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const handleChangeText = (value: string) => {
    setRawText(value);
    if (pasteWarnings.length > 0) {
      setPasteWarnings([]);
    }
  };

  const handleSelectSample = (sample: SampleRequest) => {
    setRawText(sample.text);
    setPasteWarnings([]);
  };

  const handleAnalyze = () => {
    const { warnings } = validateInput(rawText);
    const blocked = warnings.some((w) => !w.canProceed);
    if (blocked) {
      setPasteWarnings(warnings);
      return;
    }
    const result = analyzeProjectRequest(rawText);
    setPasteWarnings([]);
    setAnalysis(result);
    setView('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearAll = () => {
    setRawText('');
    setPasteWarnings([]);
    setAnalysis(null);
    setView('paste');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOverrideLabel = (category: CategoryId, label: FindingLabel) => {
    setAnalysis((prev) => (prev ? updateFindingLabelInResult(prev, category, label) : prev));
  };

  const handleDeleteFinding = (category: CategoryId) => {
    setAnalysis((prev) => (prev ? deleteFindingInResult(prev, category) : prev));
  };

  const handleRestoreFinding = (category: CategoryId) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const restored = prev.findings.map((f) =>
        f.category === category ? { ...f, isDeleted: false } : f
      );
      return updateFindingLabelInResult(
        { ...prev, findings: restored },
        category,
        restored.find((f) => f.category === category)!.label
      );
    });
  };

  const handleApplyClientReply = (category: CategoryId, answer: string) => {
    setAnalysis((prev) => (prev ? applyClientReplyToResult(prev, category, answer) : prev));
  };

  const handleUpdateBriefTitle = (projectTitle: string) => {
    setAnalysis((prev) =>
      prev ? { ...prev, brief: { ...prev.brief, projectTitle } } : prev
    );
  };

  const handleUpdateBriefSection = (category: CategoryId, value: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const sections = prev.brief.sections.map((s) =>
        s.category === category ? { ...s, value } : s
      );
      return { ...prev, brief: { ...prev.brief, sections } };
    });
  };

  const handleToggleChecklistItem = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const deliverablesChecklist = prev.brief.deliverablesChecklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      return { ...prev, brief: { ...prev.brief, deliverablesChecklist } };
    });
  };

  const handleUpdateChecklistText = (id: string, text: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const deliverablesChecklist = prev.brief.deliverablesChecklist.map((item) =>
        item.id === id ? { ...item, text } : item
      );
      return { ...prev, brief: { ...prev.brief, deliverablesChecklist } };
    });
  };

  const handleAddChecklistItem = (text: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const newItem = {
        id: `check-custom-${Date.now()}`,
        text,
        category: 'features' as CategoryId,
        confirmed: true,
        provenance: 'user_edit' as const,
        checked: false,
      };
      return {
        ...prev,
        brief: {
          ...prev.brief,
          deliverablesChecklist: [...prev.brief.deliverablesChecklist, newItem],
        },
      };
    });
  };

  const handleDeleteChecklistItem = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        brief: {
          ...prev.brief,
          deliverablesChecklist: prev.brief.deliverablesChecklist.filter(
            (item) => item.id !== id
          ),
        },
      };
    });
  };

  const handleUpdateBriefNotes = (additionalNotes: string) => {
    setAnalysis((prev) =>
      prev ? { ...prev, brief: { ...prev.brief, additionalNotes } } : prev
    );
  };

  const handleEditQuestionText = (id: string, question: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) => (q.id === id ? { ...q, question } : q)),
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4ED] text-[#1D1C19]">
      <Header
        currentView={view}
        hasAnalysis={analysis !== null}
        onNavigate={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <div className="flex-1">
        {view === 'paste' && (
          <PasteScreen
            rawText={rawText}
            warnings={pasteWarnings}
            onChangeText={handleChangeText}
            onSelectSample={handleSelectSample}
            onAnalyze={handleAnalyze}
            onClearAll={handleClearAll}
          />
        )}

        {view === 'review' && analysis && (
          <ReviewWorkspace
            result={analysis}
            onBackToPaste={() => setView('paste')}
            onClearAll={handleClearAll}
            onOverrideLabel={handleOverrideLabel}
            onDeleteFinding={handleDeleteFinding}
            onRestoreFinding={handleRestoreFinding}
            onApplyClientReply={handleApplyClientReply}
            onUpdateBriefTitle={handleUpdateBriefTitle}
            onUpdateBriefSection={handleUpdateBriefSection}
            onToggleChecklistItem={handleToggleChecklistItem}
            onUpdateChecklistText={handleUpdateChecklistText}
            onAddChecklistItem={handleAddChecklistItem}
            onDeleteChecklistItem={handleDeleteChecklistItem}
            onUpdateBriefNotes={handleUpdateBriefNotes}
            onEditQuestionText={handleEditQuestionText}
          />
        )}

        {view === 'readme' && <ReadmeView onBackToPaste={() => setView(analysis ? 'review' : 'paste')} />}

        {view === 'test-form' && <TestFormView />}
      </div>

      <Footer
        onNavigate={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
