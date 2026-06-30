document.addEventListener('DOMContentLoaded', () => {
  // Select DOM Elements
  const menuCards = document.querySelectorAll('.menu-card');
  const voteBtn = document.getElementById('vote-btn');
  const showResultsBtn = document.getElementById('show-results-btn');
  const resetBtn = document.getElementById('reset-btn');
  const totalVotesEl = document.getElementById('total-votes');
  const resultsSection = document.querySelector('.results-section');
  const voterInput = document.getElementById('voter-input');

  // ==========================================
  // [구글 앱스 스크립트 웹 앱 URL 설정]
  // google_apps_script.js 가이드를 통해 배포한 웹 앱 URL을 아래에 적어주세요.
  // 예: const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/.../exec';
  // ==========================================
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwIMHPOEqnfS93IxJTTEKvylCcTiq6M4qDJfF6oGjaRhgmeRTa0lpfO60KvMmKqfdrXMQ/exec';

  // Generate random Crayon Shin-chan character nickname
  function generateRandomNickname() {
    const characters = [
      '신짱구', '신짱아', '봉미선', '신영식', '흰둥이',
      '김철수', '한유리', '맹구', '이훈이', '신수지',
      '채성아', '나미리', '원장선생님', '액션가면', '부리부리몬',
      '이슬이누나', '봉미소', '옆집아줌마', '치타', '흑곰'
    ];
    return characters[Math.floor(Math.random() * characters.length)];
  }

  // Set initial random nickname
  voterInput.value = generateRandomNickname();

  // Google Sheet URL for JSON visualization query (Reading)
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1EHauP8sNYB2sw4HR-dYXRBchARBUvEM0rIxB2hg0-e0/gviz/tq?tqx=out:json';

  // State
  let votes = {
    bibimbap: 0,
    tonkatsu: 0,
    gukbap: 0,
    salad: 0
  };
  let selectedMenu = null;

  // Fetch votes from Google Sheet (Read)
  async function fetchSheetVotes() {
    try {
      const response = await fetch(SHEET_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const text = await response.text();

      // Parse the JSONP response wrapper (google.visualization.Query.setResponse(...))
      const jsonString = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
      const data = JSON.parse(jsonString);

      const newVotes = {
        bibimbap: 0,
        tonkatsu: 0,
        gukbap: 0,
        salad: 0
      };

      const rows = data.table.rows || [];
      rows.forEach(row => {
        // Column B (index 1) represents 'menu' (비빔밥, 돈까스, 국밥, 샐러드)
        const menuCell = row.c[1];
        const menuVal = menuCell ? menuCell.v : null;
        if (!menuVal) return;

        const menuNormalized = menuVal.toString().trim();
        if (menuNormalized === '비빔밥') newVotes.bibimbap++;
        else if (menuNormalized === '돈까스') newVotes.tonkatsu++;
        else if (menuNormalized === '국밥') newVotes.gukbap++;
        else if (menuNormalized === '샐러드') newVotes.salad++;
      });

      votes = newVotes;
      updateChart();
    } catch (error) {
      console.error('Failed to fetch Google Sheet votes:', error);
      updateChart();
    }
  }

  // Calculate and update the UI with current stats
  function updateChart() {
    const totalVotes = Object.values(votes).reduce((sum, val) => sum + val, 0);
    totalVotesEl.textContent = `총 ${totalVotes}표`;

    for (const [menu, count] of Object.entries(votes)) {
      const row = document.getElementById(`result-${menu}`);
      if (!row) continue;

      const bar = row.querySelector('.chart-bar');
      const countEl = row.querySelector('.vote-count');
      const percentageEl = row.querySelector('.vote-percentage');

      const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

      // Animate the bar width
      bar.style.width = `${percentage}%`;

      // Update text values
      countEl.textContent = `${count}표`;
      percentageEl.textContent = `${percentage}%`;
    }
  }

  // Handle Menu Card Selection
  menuCards.forEach(card => {
    // Add Click Listener
    card.addEventListener('click', () => {
      selectCard(card);
    });

    // Keyboard navigation (Enter / Space support)
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCard(card);
      }
    });
  });

  function selectCard(card) {
    const menu = card.getAttribute('data-menu');

    // Toggle active state locally
    menuCards.forEach(c => {
      c.setAttribute('aria-checked', 'false');
    });

    card.setAttribute('aria-checked', 'true');
    selectedMenu = menu;

    // Enable the voting button
    voteBtn.disabled = false;
  }

  // Handle Vote Button Click (Write)
  voteBtn.addEventListener('click', async () => {
    if (!selectedMenu) return;

    const menuVoted = selectedMenu;
    const koreanName = menuVoted === 'bibimbap' ? '비빔밥'
      : menuVoted === 'tonkatsu' ? '돈까스'
        : menuVoted === 'gukbap' ? '국밥'
          : '샐러드';

    const voterName = voterInput.value.trim() || '익명';

    // UI Loading state
    voteBtn.disabled = true;
    voteBtn.textContent = '투표 등록 중... ⏳';

    // If Google Apps Script Web App URL is set, write to Google Sheet
    if (APPS_SCRIPT_URL) {
      try {
        await fetch(`${APPS_SCRIPT_URL}?menu=${encodeURIComponent(koreanName)}&voter=${encodeURIComponent(voterName)}`, {
          mode: 'no-cors' // Safe dispatch for Google Apps Script redirects
        });
      } catch (e) {
        console.error('Failed to submit vote to Google Sheets:', e);
      }
    }

    // Increment locally to show immediate response
    votes[menuVoted]++;
    updateChart();

    // Reset selection states
    const activeCard = document.querySelector('.menu-card[aria-checked="true"]');
    if (activeCard) {
      activeCard.setAttribute('aria-checked', 'false');
    }
    voteBtn.textContent = '투표 완료! 🎉';
    selectedMenu = null;

    // Show results section automatically
    resultsSection.classList.remove('hidden');

    // Trigger subtle success animation
    const targetRow = document.getElementById(`result-${menuVoted}`);
    if (targetRow) {
      targetRow.style.transform = 'scale(1.02)';
      setTimeout(() => {
        targetRow.style.transform = 'scale(1)';
      }, 300);
    }

    resultsSection.scrollIntoView({ behavior: 'smooth' });

    // Sync with Google Sheet data again after Google server process time (1.5 seconds)
    if (APPS_SCRIPT_URL) {
      setTimeout(async () => {
        await fetchSheetVotes();
        voteBtn.textContent = '투표하기';
      }, 1500);
    } else {
      setTimeout(() => {
        voteBtn.textContent = '투표하기';
        alert('로컬 시뮬레이션 투표 완료! (구글 시트 연동을 원하시면 google_apps_script.js 안내에 따라 APPS_SCRIPT_URL을 등록해주세요.)');
      }, 1500);
    }
  });

  // Handle Show Results Button Click
  showResultsBtn.addEventListener('click', async () => {
    resultsSection.classList.toggle('hidden');
    if (!resultsSection.classList.contains('hidden')) {
      showResultsBtn.textContent = '불러오는 중... ⏳';
      await fetchSheetVotes();
      showResultsBtn.textContent = '투표 결과 보기 📊';
      resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Handle Reset Button Click
  resetBtn.addEventListener('click', () => {
    if (confirm('로컬 투표 현황을 0표로 초기화하시겠습니까? (구글 시트 데이터는 초기화되지 않습니다.)')) {
      votes = {
        bibimbap: 0,
        tonkatsu: 0,
        gukbap: 0,
        salad: 0
      };

      // Reset selections
      menuCards.forEach(c => {
        c.setAttribute('aria-checked', 'false');
      });
      voteBtn.disabled = true;
      selectedMenu = null;

      updateChart();
    }
  });

  // Run initialization by fetching sheet votes
  fetchSheetVotes();
});
