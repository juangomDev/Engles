import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../src/App';
import { resetStorageCacheForTests } from '../src/lib/storage';

describe('Local Study Viewer UI flows', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageCacheForTests();
  });

  it('renders the 12-week dashboard with Continue Today and navigates through a 4-block daily session', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: /continuar hoy/i })).toBeInTheDocument();
    expect(screen.getByText(/^Semana 1$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Semana 12$/i)).toBeInTheDocument();

    // Open Day 1 via Continue Today
    fireEvent.click(screen.getByRole('button', { name: /continuar hoy/i }));
    expect(screen.getByText(/Saludar y presentarte con naturalidad/i)).toBeInTheDocument();

    // Move to Block 2 (Input + Chunks with linking sounds)
    fireEvent.click(screen.getByRole('button', { name: /2\.\s*Input y Chunks/i }));
    expect(screen.getAllByText(/Linking/i).length).toBeGreaterThan(0);

    // Move to Block 3 (Guion + Hide English active recall curtain)
    fireEvent.click(screen.getByRole('button', { name: /3\.\s*Guion y Shadowing/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ocultar inglés/i }));
    const revealButtons = screen.getAllByRole('button', { name: /Revelar inglés/i });
    expect(revealButtons.length).toBeGreaterThan(0);

    // Move to Block 4 (Output + complete session -> unlocks SRS chunks)
    fireEvent.click(screen.getByRole('button', { name: /4\.\s*Output activo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Marcar sesión completada/i }));
    expect(screen.getByText(/Sus chunks ya están en tu mazo SRS/i)).toBeInTheDocument();
  });

  it('supports Sentence Mining creation and live SRS review with 4 ratings', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Repaso SRS y Mis frases/i }));

    fireEvent.change(screen.getByLabelText(/Oración en inglés/i), {
      target: { value: 'I figured it out!' },
    });
    fireEvent.change(screen.getByLabelText(/Significado en español/i), {
      target: { value: '¡Ya lo resolví!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar en mi mazo SRS/i }));

    expect(screen.getAllByText('I figured it out!').length).toBeGreaterThan(0);

    // Reveal back of card and rate "Bien"
    fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bien/i }));
    expect(screen.getByText(/Al día por hoy/i)).toBeInTheDocument();
  });

  it('grades Week 1 exam accurately and shows clickable remediation days when score is below threshold', () => {
    render(<App />);

    const examButtons = screen.getAllByRole('button', { name: /Examen Semana 1/i });
    fireEvent.click(examButtons[0]);

    expect(screen.getByRole('heading', { name: /Examen Semana 1/i })).toBeInTheDocument();

    // Submit empty exam to confirm low score triggers remediation links
    fireEvent.click(screen.getByRole('button', { name: /Entregar y calificar examen/i }));

    const resultRegion = screen.getByTestId('exam-results');
    expect(within(resultRegion).getByText(/Aún falta reforzar/i)).toBeInTheDocument();
    expect(
      within(resultRegion).getAllByRole('button', { name: /Repasar Semana 1 · Día/i }).length
    ).toBeGreaterThan(0);
  });

  it('approves Week 1 exam when all answers, ordered blocks, and oral rubric criteria pass', () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Examen Semana 1/i })[0]);

    // Parte A (5 correct options)
    fireEvent.click(screen.getByRole('button', { name: /Saludando de forma casual y presentándose/i }));
    fireEvent.click(screen.getByRole('button', { name: /Que repitas y hables un poco más despacio/i }));
    fireEvent.click(screen.getByRole('button', { name: /lucia\.garcia@gmail\.com/i }));
    fireEvent.click(screen.getByRole('button', { name: /\$4\.50 y abren hasta las 8:30/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Pregunta si es tu primera vez y aclara que es gratis/i })
    );

    // Parte B multiple choice (3)
    fireEvent.click(screen.getByRole('button', { name: /Excuse me, what does that mean\?/i }));
    fireEvent.click(screen.getByRole('button', { name: /Do you take card or cash only\?/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Nice to meet you too! Have a great day\./i })
    );

    // Parte B ordered blocks (B4 + B5)
    fireEvent.click(screen.getByRole('button', { name: 'Could you' }));
    fireEvent.click(screen.getByRole('button', { name: 'say that' }));
    fireEvent.click(screen.getByRole('button', { name: 'again,' }));
    fireEvent.click(screen.getByRole('button', { name: 'please?' }));

    fireEvent.click(screen.getByRole('button', { name: 'What time' }));
    fireEvent.click(screen.getByRole('button', { name: 'do you' }));
    fireEvent.click(screen.getByRole('button', { name: 'close' }));
    fireEvent.click(screen.getByRole('button', { name: 'today?' }));

    // Parte C oral rubric checkboxes (all 12 checked)
    for (const checkbox of screen.getAllByRole('checkbox')) {
      fireEvent.click(checkbox);
    }

    fireEvent.click(screen.getByRole('button', { name: /Entregar y calificar examen/i }));

    const resultRegion = screen.getByTestId('exam-results');
    expect(within(resultRegion).getByText(/¡Aprobado con 100%!/i)).toBeInTheDocument();
  });

  it('supports Role B masking, Block 4 inline Sentence Mining, output draft persistence, and Stage 1 exam', () => {
    const { unmount } = render(<App />);

    // Open Week 1 Day 1
    fireEvent.click(screen.getByRole('button', { name: /continuar hoy/i }));
    fireEvent.click(screen.getByRole('button', { name: /3\.\s*Guion y Shadowing/i }));

    // Role B mode hides only Role B turns and lets individual lines reveal
    fireEvent.click(screen.getByRole('button', { name: /Practicar Rol B/i }));
    const curtainsBefore = screen.getAllByRole('button', { name: /Revelar inglés/i });
    expect(curtainsBefore.length).toBe(5); // 5 B turns in Day 1
    fireEvent.click(curtainsBefore[0]);
    expect(screen.getAllByRole('button', { name: /Revelar inglés/i })).toHaveLength(4);

    // Block 4: save draft + quick Sentence Mining + complete session
    fireEvent.click(screen.getByRole('button', { name: /4\.\s*Output activo/i }));
    fireEvent.change(screen.getByLabelText(/Tu borrador en inglés/i), {
      target: { value: "Hi! I'm Carlos from Lima." },
    });
    fireEvent.change(screen.getByLabelText(/Frase en inglés/i), {
      target: { value: "I'm running late" },
    });
    fireEvent.change(screen.getByLabelText(/Significado en español/i), {
      target: { value: 'Voy tarde' },
    });
    fireEvent.click(screen.getByRole('button', { name: /\+ Guardar en Mis frases/i }));
    expect(screen.getByText(/Guardada en tu mazo SRS/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Marcar sesión completada/i }));

    // Simulate page reload to confirm localStorage persistence
    unmount();
    resetStorageCacheForTests();
    render(<App />);

    // Continue Today should now advance to Week 1 Day 2!
    expect(screen.getByText(/Semana 1 · Día 2:/i)).toBeInTheDocument();
    // Due SRS badge should reflect the personal Sentence Mining card added today
    expect(screen.getByRole('button', { name: /Repasar 1 tarjeta SRS/i })).toBeInTheDocument();

    // Open Stage 1 integrative exam and confirm all 5 oral turns render
    fireEvent.click(screen.getByRole('button', { name: /Abrir Examen de Etapa 1/i }));
    expect(screen.getByText(/Turno 1 \(Primer encuentro/i)).toBeInTheDocument();
    expect(screen.getByText(/Turno 5 \(Coordinar próximo plan/i)).toBeInTheDocument();
  });
});
