function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, callback, primary = false) {
  const control = element('button', label, 'action' + (primary ? ' primary' : ''));
  control.type = 'button';
  control.addEventListener('click', callback);
  return control;
}

function status(className) {
  const node = element('div', undefined, className);
  node.setAttribute('role', 'status');
  return node;
}

function shuffled(items) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function feedback(panel, correct, message, paragraphs = []) {
  const result = element('div', undefined, 'practice-result ' + (correct ? 'practice-correct' : 'practice-review'));
  result.append(element('strong', message), ...paragraphs.map(text => element('p', text)));
  panel.replaceChildren(result);
}

function sequencing(activity, setComplete) {
  const root = element('div');
  const bank = element('div', undefined, 'practice-bank');
  const placed = element('ol', undefined, 'practice-sequence');
  placed.setAttribute('aria-label', 'Your sequence');
  placed.setAttribute('role', 'list');
  const dropZone = element('div', undefined, 'practice-dropzone');
  dropZone.append(placed);
  const actions = element('div', undefined, 'actions');
  const response = status();
  let options = shuffled(activity.options);
  let selection = [];
  let results;
  let dragged;

  const check = button('Check Sequence', () => {
    if (selection.length !== options.length) return;
    results = selection.map((id, index) => id === activity.answer[index]);
    const correct = results.every(Boolean);
    if (correct) setComplete(true);
    render();
    feedback(response, correct, activity.feedback[correct ? 'correct' : 'incorrect'], correct ? activity.explanations : []);
  }, true);
  const reset = button('Reset', () => {
    selection = [];
    options = shuffled(activity.options);
    setComplete(false);
    clearFeedback();
    render();
  });

  function clearFeedback() {
    results = undefined;
    response.replaceChildren();
  }

  function insert(id, destination, fromBank = false) {
    if (!id || !options.some(option => option.id === id) || id === destination) return;
    selection = selection.filter(item => item !== id);
    const index = destination ? selection.indexOf(destination) : selection.length;
    selection.splice(index, 0, id);
    clearFeedback();
    render(id, fromBank);
  }

  function makeDraggable(control, id) {
    control.draggable = true;
    control.addEventListener('dragstart', event => {
      dragged = id;
      event.dataTransfer.setData('text/plain', id);
      event.dataTransfer.effectAllowed = 'move';
    });
    control.addEventListener('dragend', () => { dragged = undefined; });
  }

  function allowDrop(target, destination) {
    target.addEventListener('dragover', event => {
      if (!dragged) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    });
    target.addEventListener('drop', event => {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
      const id = dragged;
      dragged = undefined;
      const bounds = destination && target.getBoundingClientRect?.();
      const after = bounds && event.clientY > bounds.top + bounds.height / 2;
      insert(id, after ? selection[selection.indexOf(destination) + 1] : destination);
    });
  }

  function render(focusId, focusBank = false) {
    let focusTarget;
    const available = options.filter(({ id }) => !selection.includes(id));
    bank.replaceChildren(...available.map(({ id, label }) => {
      const item = button(label, () => insert(id, undefined, true));
      item.setAttribute('aria-label', 'Add ' + label + ' to sequence');
      makeDraggable(item, id);
      return item;
    }));
    if (!available.length) bank.append(element('p', 'All structures are in your sequence.', 'practice-meta'));
    placed.replaceChildren(...selection.map((id, index) => {
      const { label } = options.find(option => option.id === id);
      const result = results?.[index];
      const row = element('li', undefined, 'practice-row');
      row.tabIndex = -1;
      if (id === focusId) focusTarget = row;
      if (result !== undefined) row.classList.add(result ? 'practice-correct' : 'practice-review');
      const title = element('div');
      title.append(element('strong', (index + 1) + '. ' + label));
      if (result !== undefined) title.append(element('span', result ? 'Correct position' : 'Review this position', 'practice-mark'));
      const movement = element('div', undefined, 'practice-movement');
      const up = button('Up', () => insert(id, selection[index - 1]));
      up.disabled = index === 0;
      up.setAttribute('aria-label', 'Move ' + label + ' up');
      const down = button('Down', () => insert(id, selection[index + 2]));
      down.disabled = index === selection.length - 1;
      down.setAttribute('aria-label', 'Move ' + label + ' down');
      const remove = button('Remove', () => {
        selection = selection.filter(item => item !== id);
        clearFeedback();
        render();
        Array.from(bank.children).find(item => item.dataset.option === id)?.focus();
      });
      remove.setAttribute('aria-label', 'Remove ' + label + ' from sequence');
      movement.append(up, down, remove);
      row.append(title, movement);
      makeDraggable(title, id);
      allowDrop(row, id);
      return row;
    }));
    available.forEach(({ id }, index) => { bank.children[index].dataset.option = id; });
    check.disabled = selection.length !== options.length;
    if (focusBank && available.length) bank.children[0].focus();
    else if (focusTarget) focusTarget.focus();
  }

  allowDrop(dropZone);
  actions.append(check, reset);
  root.append(element('p', 'Select or drag a structure to add it. Use Up, Down or Remove to adjust the order.', 'practice-meta'),
    element('h4', 'Available structures'), bank, element('h4', 'Your sequence'), dropZone, actions, response);
  render();
  return root;
}

function matching(activity, setComplete) {
  const root = element('div');
  const rows = element('div', undefined, 'practice-matches');
  const response = status();
  const assignments = new Map();
  let options = shuffled(activity.options);
  const fields = activity.prompts.map(({ id, label }) => {
    const row = element('div', undefined, 'practice-row');
    const field = element('label');
    const select = element('select');
    const mark = element('span', undefined, 'practice-mark');
    field.append(element('strong', label), select);
    row.append(field, mark);
    rows.append(row);
    select.addEventListener('change', () => {
      const selected = select.value;
      const previous = assignments.get(id);
      const other = selected && activity.prompts.find(prompt => prompt.id !== id && assignments.get(prompt.id) === selected);
      if (other) {
        if (previous) assignments.set(other.id, previous);
        else assignments.delete(other.id);
      }
      if (selected) assignments.set(id, selected);
      else assignments.delete(id);
      clearFeedback();
      refresh();
      if (other) response.textContent = previous
        ? 'Swapped the functions for ' + label + ' and ' + other.label + '.'
        : 'Moved the function to ' + label + '. Choose a new function for ' + other.label + '.';
    });
    return { id, select, row, mark };
  });

  const check = button('Check Matches', () => {
    if (assignments.size !== fields.length) return;
    let correctCount = 0;
    for (const { id, row, mark } of fields) {
      const correct = assignments.get(id) === activity.answer[id];
      correctCount += Number(correct);
      row.classList.toggle('practice-correct', correct);
      row.classList.toggle('practice-review', !correct);
      mark.textContent = correct ? 'Correct match' : 'Review this match';
    }
    const correct = correctCount === fields.length;
    if (correct) setComplete(true);
    const title = correct ? activity.feedback.correct : correctCount + ' of ' + fields.length + ' matched correctly.';
    feedback(response, correct, title, correct ? activity.explanations : [activity.feedback.incorrect]);
  }, true);
  const reset = button('Reset', () => {
    assignments.clear();
    options = shuffled(activity.options);
    setComplete(false);
    clearFeedback();
    populate();
  });

  function clearFeedback() {
    response.replaceChildren();
    for (const { row, mark } of fields) {
      row.classList.remove('practice-correct', 'practice-review');
      mark.textContent = '';
    }
  }

  function populate() {
    for (const { select } of fields) {
      const blank = element('option', 'Choose a function');
      blank.value = '';
      select.replaceChildren(blank, ...options.map(({ id, label }) => {
        const option = element('option', label);
        option.value = id;
        return option;
      }));
    }
    refresh();
  }

  function refresh() {
    for (const { id, select } of fields) {
      select.value = assignments.get(id) ?? '';
    }
    check.disabled = assignments.size !== fields.length;
  }

  const actions = element('div', undefined, 'actions');
  actions.append(check, reset);
  root.append(element('p', 'Choosing a function already in use swaps the two answers. If your row is blank, it moves the function to that row.', 'practice-meta'),
    rows, actions, response);
  populate();
  return root;
}

export function questionForm(question, onSubmit) {
  const form = element('form', undefined, 'practice-question');
  const choices = element('fieldset');
  const submit = element('button', 'Check Answer', 'action primary');
  submit.type = 'submit';
  const inputs = shuffled(question.options).map(option => {
    const label = element('label', undefined, 'option');
    const input = element('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = option.id;
    label.append(input, element('span', option.label));
    return { label, input, option };
  });
  choices.append(element('legend', question.prompt), ...inputs.map(({ label }) => label));
  form.append(choices, submit);
  submit.disabled = true;
  form.addEventListener('change', () => { submit.disabled = choices.disabled; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const selected = inputs.find(({ input }) => input.checked);
    if (!selected || submit.disabled) return;
    const correct = selected.option.id === question.answer;
    choices.disabled = true;
    submit.disabled = true;
    selected.label.classList.add(correct ? 'practice-correct' : 'practice-review');
    onSubmit(correct, selected.option);
  });
  return form;
}

function scenario(activity, setComplete) {
  const root = element('div');
  function render(moveFocus = false) {
    const response = status();
    const form = questionForm(activity, (correct, option) => {
      if (correct) setComplete(true);
      const explanations = correct ? activity.explanations : [option.feedback ?? activity.feedback.incorrect];
      feedback(response, correct, activity.feedback[correct ? 'correct' : 'incorrect'], explanations);
      root.append(button('Try Again', () => render(true)));
      response.tabIndex = -1;
      response.focus();
    });
    root.replaceChildren(element('p', activity.scenario), form, response);
    if (moveFocus) form.querySelector('input').focus();
  }
  render();
  return root;
}

const activitiesByType = { sequencing, matching, scenario };

function renderActivities(config, completion, onSave) {
  const root = element('section', undefined, 'practice-panel');
  const counter = status('practice-meta');
  const position = element('p', undefined, 'practice-meta');
  const navigation = element('div', undefined, 'actions practice-navigation');
  const panels = config.activities.map(activity => {
    const heading = element('h4', activity.title);
    heading.tabIndex = -1;
    const panel = element('div');
    panel.append(heading, element('p', activity.instructions), activitiesByType[activity.type](activity, complete => {
      if (complete) completion[activity.id] = true;
      else delete completion[activity.id];
      updateCounter();
      onSave();
    }));
    return { panel, heading };
  });
  let current = 0;
  const previous = button('Previous Activity', () => show(current - 1, true));
  const next = button('Next Activity', () => show(current + 1, true));
  navigation.append(previous, next);
  root.append(element('h3', 'Apply Your Understanding'), element('p', config.intro), counter, position,
    ...panels.map(({ panel }) => panel), navigation);

  function updateCounter() {
    const completed = config.activities.filter(activity => completion[activity.id] === true).length;
    counter.textContent = 'Interactive activities: ' + completed + ' of ' + panels.length + ' completed.';
  }

  function show(index, moveFocus) {
    if (!panels[index]) return;
    current = index;
    position.textContent = 'Activity ' + (current + 1) + ' of ' + panels.length;
    panels.forEach(({ panel }, i) => { panel.hidden = current !== i; });
    previous.disabled = current === 0;
    next.disabled = current === panels.length - 1;
    if (moveFocus) panels[current].heading.focus();
  }

  updateCounter();
  show(0);
  return root;
}

function renderQuiz(questions, progress, onSave) {
  const root = element('section', undefined, 'practice-panel');
  const count = status('practice-meta');
  const content = element('div');
  root.append(element('h3', 'Knowledge Check'), count, content);
  progress.answers = Array.isArray(progress.answers) ? progress.answers.slice(0, questions.length) : [];

  function updateCount() {
    count.textContent = 'Knowledge check: ' + progress.answers.length + ' of ' + questions.length + ' answered.';
  }

  function render(moveFocus = false) {
    updateCount();
    const index = progress.answers.length;
    const heading = element('h4', index >= questions.length ? 'Results' : 'Question ' + (index + 1) + ' of ' + questions.length);
    heading.tabIndex = -1;
    if (index >= questions.length) {
      content.replaceChildren(heading, element('p', 'Score: ' + progress.latestScore + ' of ' + questions.length + ' correct.'),
        element('p', 'First-attempt score: ' + progress.firstScore + ' of ' + questions.length + '.', 'practice-meta'),
        button('Retry Knowledge Check', () => {
          progress.answers = [];
          onSave();
          render(true);
        }, true));
    } else {
      const question = questions[index];
      const response = status();
      const actions = element('div', undefined, 'actions');
      const form = questionForm(question, (correct, option) => {
        progress.answers.push(option.id);
        const finished = progress.answers.length === questions.length;
        if (finished) {
          progress.latestScore = questions.filter((item, i) => item.answer === progress.answers[i]).length;
          progress.firstScore ??= progress.latestScore;
        }
        onSave();
        updateCount();
        feedback(response, correct, correct ? 'Correct.' : 'Review the explanation.', question.explanations);
        actions.append(button(finished ? 'See Results' : 'Next Question', () => render(true), true));
        response.tabIndex = -1;
        response.focus();
      });
      content.replaceChildren(heading, form, response, actions);
    }
    if (moveFocus) heading.focus();
  }

  render();
  return root;
}

export function renderLearningPractice(config, state, onSave) {
  state.activities ??= {};
  const activities = renderActivities(config, state.activities, onSave);
  if (!config.knowledgeCheck) return [activities];
  state.quiz ??= {};
  return [activities, renderQuiz(config.knowledgeCheck, state.quiz, onSave)];
}
