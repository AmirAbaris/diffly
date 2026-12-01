"""Tests for challenge API endpoints."""

from fastapi.testclient import TestClient
from sqlmodel import Session

from backend.models.challenge import Category, Difficulty, Language
from backend.models.submission import Submission
from backend.seed.challenges import CHALLENGES_DATA
from backend.seed.seed_data import seed_challenges


def _matches_search(challenge: dict, query: str) -> bool:
    needle = query.strip().lower()
    return (
        needle in challenge["title"].lower()
        or needle in challenge["description"].lower()
        or needle in challenge["slug"].lower()
    )


def test_list_challenges_returns_challenge_summaries(
    client: TestClient, session: Session
):
    """GET /api/challenges returns ChallengeSummary excluding secrets."""
    seed_challenges(session)

    response = client.get("/api/challenges")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 25
    assert len(data) == len(CHALLENGES_DATA)

    slugs = {item["slug"] for item in data}
    expected_sample_slugs = {
        "agent-unsanitized-exec",
        "fastapi-raw-sql-injection",
        "nextjs-race-condition-useeffect",
        "agent-prompt-injection-leak",
        "asyncio-unhandled-task-gather",
    }
    assert expected_sample_slugs.issubset(slugs)

    # Verify ChallengeSummary metadata on a challenge
    item = next(ch for ch in data if ch["slug"] == "agent-unsanitized-exec")
    assert item["id"] is not None
    assert item["title"] == "Unsanitized Autonomous Calculator Tool Execution"
    assert item["difficulty"] == Difficulty.EASY.value
    assert item["category"] == Category.AGENT_ANTIPATHS.value
    assert item["language"] == Language.PYTHON.value
    assert item["estimated_minutes"] == 5
    assert len(item["description"]) > 0
    assert item["line_count"] > 0
    assert item["total_hints"] == 3
    assert item["is_solved"] is False
    assert item["best_score"] is None

    # Verify secrets and heavy detail fields are excluded from ChallengeSummary
    assert "expected_issues" not in item
    assert "canonical_review" not in item
    assert "recommended_fix_diff" not in item
    assert "code_snippet" not in item
    assert "threat_model" not in item
    assert "defect_target" not in item
    assert "hints" not in item


def test_list_challenges_filter_by_difficulty(client: TestClient, session: Session):
    """Filter challenges by difficulty query parameter."""
    seed_challenges(session)

    expected_easy = sum(
        1 for ch in CHALLENGES_DATA if ch["difficulty"] == Difficulty.EASY
    )
    expected_med = sum(
        1 for ch in CHALLENGES_DATA if ch["difficulty"] == Difficulty.MEDIUM
    )
    expected_hard = sum(
        1 for ch in CHALLENGES_DATA if ch["difficulty"] == Difficulty.HARD
    )

    res = client.get("/api/challenges?difficulty=Easy")
    assert res.status_code == 200
    easy_items = res.json()
    assert len(easy_items) == expected_easy
    assert all(item["difficulty"] == "Easy" for item in easy_items)

    res_med = client.get("/api/challenges?difficulty=Medium")
    assert res_med.status_code == 200
    med_items = res_med.json()
    assert len(med_items) == expected_med
    assert all(item["difficulty"] == "Medium" for item in med_items)

    res_hard = client.get("/api/challenges?difficulty=Hard")
    assert res_hard.status_code == 200
    hard_items = res_hard.json()
    assert len(hard_items) == expected_hard
    assert all(item["difficulty"] == "Hard" for item in hard_items)
    assert any(item["slug"] == "agent-prompt-injection-leak" for item in hard_items)


def test_list_challenges_filter_by_category(client: TestClient, session: Session):
    """Filter challenges by category query parameter."""
    seed_challenges(session)

    expected_concurrency = sum(
        1 for ch in CHALLENGES_DATA if ch["category"] == Category.CONCURRENCY
    )

    res = client.get("/api/challenges?category=Concurrency")
    assert res.status_code == 200
    concurrency_items = res.json()
    assert len(concurrency_items) == expected_concurrency
    slugs = {item["slug"] for item in concurrency_items}
    expected_slugs = {
        "nextjs-race-condition-useeffect",
        "asyncio-unhandled-task-gather",
    }
    assert expected_slugs.issubset(slugs)


def test_list_challenges_filter_by_language(client: TestClient, session: Session):
    """Filter challenges by language query parameter."""
    seed_challenges(session)

    expected_ts = sum(
        1 for ch in CHALLENGES_DATA if ch["language"] == Language.TYPESCRIPT
    )
    expected_py = sum(1 for ch in CHALLENGES_DATA if ch["language"] == Language.PYTHON)
    expected_go = sum(1 for ch in CHALLENGES_DATA if ch["language"] == Language.GO)
    expected_rs = sum(1 for ch in CHALLENGES_DATA if ch["language"] == Language.RUST)
    expected_java = sum(1 for ch in CHALLENGES_DATA if ch["language"] == Language.JAVA)
    expected_csharp = sum(
        1 for ch in CHALLENGES_DATA if ch["language"] == Language.CSHARP
    )

    res = client.get("/api/challenges?language=typescript")
    assert res.status_code == 200
    ts_items = res.json()
    assert len(ts_items) == expected_ts
    assert any(item["slug"] == "nextjs-race-condition-useeffect" for item in ts_items)

    res_py = client.get("/api/challenges?language=python")
    assert res_py.status_code == 200
    assert len(res_py.json()) == expected_py

    res_go = client.get("/api/challenges?language=go")
    assert res_go.status_code == 200
    assert len(res_go.json()) == expected_go

    res_rs = client.get("/api/challenges?language=rust")
    assert res_rs.status_code == 200
    assert len(res_rs.json()) == expected_rs

    res_java = client.get("/api/challenges?language=java")
    assert res_java.status_code == 200
    java_items = res_java.json()
    assert len(java_items) == expected_java
    assert all(item["language"] == "java" for item in java_items)

    res_csharp = client.get("/api/challenges?language=csharp")
    assert res_csharp.status_code == 200
    csharp_items = res_csharp.json()
    assert len(csharp_items) == expected_csharp
    assert all(item["language"] == "csharp" for item in csharp_items)


def test_list_challenges_filter_by_csharp_persisted_row(
    client: TestClient, session: Session
):
    """GET /api/challenges?language=csharp returns persisted C# challenges."""
    from backend.models.challenge import Challenge

    csharp_ch = Challenge(
        slug="csharp-filter-test",
        title="C# Filter Verification",
        difficulty=Difficulty.EASY,
        category=Category.PERFORMANCE,
        language=Language.CSHARP,
        description="Verify C# language filtering.",
        code_snippet="using var client = new HttpClient();\n",
        is_public=True,
    )
    session.add(csharp_ch)
    session.commit()

    res = client.get("/api/challenges?language=csharp")
    assert res.status_code == 200
    items = res.json()
    assert any(
        item["slug"] == "csharp-filter-test" and item["language"] == "csharp"
        for item in items
    )

    res_alias = client.get("/api/challenges?language=cs")
    assert res_alias.status_code == 200
    assert any(item["slug"] == "csharp-filter-test" for item in res_alias.json())


def test_list_challenges_filter_by_search(client: TestClient, session: Session):
    """Search challenges by keyword."""
    seed_challenges(session)

    expected_slugs = {
        ch["slug"] for ch in CHALLENGES_DATA if _matches_search(ch, "injection")
    }
    res = client.get("/api/challenges?search=injection")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == len(expected_slugs)
    slugs = {item["slug"] for item in items}
    assert slugs == expected_slugs
    assert {
        "fastapi-raw-sql-injection",
        "agent-prompt-injection-leak",
    }.issubset(slugs)


def test_list_challenges_filter_combinations(client: TestClient, session: Session):
    """Verify multiple filter combinations applied together."""
    seed_challenges(session)

    expected_easy_py = sum(
        1
        for ch in CHALLENGES_DATA
        if ch["difficulty"] == Difficulty.EASY and ch["language"] == Language.PYTHON
    )
    res = client.get("/api/challenges?difficulty=Easy&language=python")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == expected_easy_py
    assert all(
        item["difficulty"] == "Easy" and item["language"] == "python" for item in items
    )

    expected_conc_ts = sum(
        1
        for ch in CHALLENGES_DATA
        if ch["category"] == Category.CONCURRENCY
        and ch["language"] == Language.TYPESCRIPT
    )
    res = client.get("/api/challenges?category=Concurrency&language=typescript")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == expected_conc_ts
    assert "nextjs-race-condition-useeffect" in {item["slug"] for item in items}

    expected_inj_hard_slugs = {
        ch["slug"]
        for ch in CHALLENGES_DATA
        if ch["difficulty"] == Difficulty.HARD and _matches_search(ch, "injection")
    }
    res = client.get("/api/challenges?search=injection&difficulty=Hard")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == len(expected_inj_hard_slugs)
    assert {item["slug"] for item in items} == expected_inj_hard_slugs
    assert "agent-prompt-injection-leak" in {item["slug"] for item in items}

    expected_easy_rust = sum(
        1
        for ch in CHALLENGES_DATA
        if ch["difficulty"] == Difficulty.EASY and ch["language"] == Language.RUST
    )
    res_empty = client.get("/api/challenges?difficulty=Easy&language=rust")
    assert res_empty.status_code == 200
    assert len(res_empty.json()) == expected_easy_rust

    expected_easy_java = sum(
        1
        for ch in CHALLENGES_DATA
        if ch["difficulty"] == Difficulty.EASY and ch["language"] == Language.JAVA
    )
    res_easy_java = client.get("/api/challenges?difficulty=Easy&language=java")
    assert res_easy_java.status_code == 200
    easy_java_items = res_easy_java.json()
    assert len(easy_java_items) == expected_easy_java
    assert all(
        item["difficulty"] == "Easy" and item["language"] == "java"
        for item in easy_java_items
    )

    res_none = client.get("/api/challenges?search=no-such-challenge-xyz-999")
    assert res_none.status_code == 200
    assert res_none.json() == []


def test_list_challenges_user_completion_status_guest(
    client: TestClient, session: Session, as_guest
):
    """Guest session tracks completion status and highest score."""
    challenges = seed_challenges(session)
    ch1 = challenges[0]
    ch2 = challenges[1]

    session_id = as_guest(client, "test-guest-session-123")

    # ch1 has 2 submissions (50 and 85) -> best_score=85, is_solved=True
    sub1 = Submission(
        challenge_id=ch1.id,
        session_id=session_id,
        score=50,
        comments="Initial attempt",
    )
    sub2 = Submission(
        challenge_id=ch1.id,
        session_id=session_id,
        score=85,
        comments="Second attempt with correct lines",
    )
    # ch2 has 1 submission (70) -> best_score=70, is_solved=False
    sub3 = Submission(
        challenge_id=ch2.id,
        session_id=session_id,
        score=70,
        comments="Partial attempt",
    )
    session.add_all([sub1, sub2, sub3])
    session.commit()

    # Query with signed guest cookie
    res = client.get("/api/challenges")
    assert res.status_code == 200
    data = res.json()

    item1 = next(item for item in data if item["id"] == ch1.id)
    assert item1["is_solved"] is True
    assert item1["best_score"] == 85

    item2 = next(item for item in data if item["id"] == ch2.id)
    assert item2["is_solved"] is False
    assert item2["best_score"] == 70

    # Remaining challenges should have is_solved=False and best_score=None
    unattempted = [item for item in data if item["id"] not in (ch1.id, ch2.id)]
    for item in unattempted:
        assert item["is_solved"] is False
        assert item["best_score"] is None

    # Query with a different signed guest cookie sees no completion
    as_guest(client, "other-session")
    res_other = client.get("/api/challenges")
    data_other = res_other.json()
    assert all(item["is_solved"] is False for item in data_other)
    assert all(item["best_score"] is None for item in data_other)


def test_list_challenges_user_completion_status_authenticated(
    session: Session, register_user, login_as
):
    """Authenticated user tracks completion status and highest score."""
    challenges = seed_challenges(session)
    ch1 = challenges[0]

    user = register_user("learner")
    auth_client = login_as("learner")

    sub = Submission(
        challenge_id=ch1.id,
        user_id=user["id"],
        score=95,
        comments="Great review",
    )
    session.add(sub)
    session.commit()

    res = auth_client.get("/api/challenges")
    assert res.status_code == 200
    data = res.json()
    item1 = next(item for item in data if item["id"] == ch1.id)
    assert item1["is_solved"] is True
    assert item1["best_score"] == 95


def test_get_challenge_by_slug(client: TestClient, session: Session):
    """Retrieve ChallengeDetail by URL slug."""
    seed_challenges(session)

    res = client.get("/api/challenges/agent-unsanitized-exec")
    assert res.status_code == 200
    data = res.json()
    assert data["slug"] == "agent-unsanitized-exec"
    assert data["title"] == "Unsanitized Autonomous Calculator Tool Execution"
    assert data["difficulty"] == "Easy"
    assert data["category"] == "Agent Antipaths"
    assert data["language"] == "python"
    assert "eval(" in data["code_snippet"]
    assert len(data["threat_model"]) > 0
    assert len(data["defect_target"]) > 0
    assert data["estimated_minutes"] == 5
    assert data["line_count"] > 0
    assert data["total_hints"] == 3
    assert data["is_solved"] is False
    assert data["best_score"] is None

    # Verify secret fields are excluded
    assert "expected_issues" not in data
    assert "canonical_review" not in data
    assert "recommended_fix_diff" not in data
    assert "hints" not in data


def test_get_challenge_by_numeric_id(client: TestClient, session: Session):
    """Retrieve ChallengeDetail by numeric database ID."""
    seed_challenges(session)

    res_list = client.get("/api/challenges")
    first_ch = res_list.json()[0]
    first_id = first_ch["id"]

    res = client.get(f"/api/challenges/{first_id}")
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == first_id
    assert data["slug"] == first_ch["slug"]
    assert "code_snippet" in data
    assert "threat_model" in data


def test_get_challenge_user_completion_status(
    client: TestClient, session: Session, register_user, login_as, as_guest
):
    """GET /api/challenges/{identifier} reflects user completion status."""
    challenges = seed_challenges(session)
    ch = challenges[0]
    session_id = as_guest(client, "test-detail-session")

    sub = Submission(
        challenge_id=ch.id,
        session_id=session_id,
        score=90,
        comments="High score review",
    )
    session.add(sub)
    session.commit()

    # Guest session test
    res = client.get(f"/api/challenges/{ch.slug}")
    assert res.status_code == 200
    data = res.json()
    assert data["is_solved"] is True
    assert data["best_score"] == 90

    # Authenticated user test
    user = register_user("detailuser")
    auth_client = login_as("detailuser")

    user_sub = Submission(
        challenge_id=ch.id,
        user_id=user["id"],
        score=92,
        comments="Auth user review",
    )
    session.add(user_sub)
    session.commit()

    res_auth = auth_client.get(f"/api/challenges/{ch.slug}")
    assert res_auth.status_code == 200
    data_auth = res_auth.json()
    assert data_auth["is_solved"] is True
    assert data_auth["best_score"] == 92


def test_get_challenge_not_found(client: TestClient, session: Session):
    """Returns 404 with exact detail message when challenge is not found."""
    seed_challenges(session)

    res = client.get("/api/challenges/non-existent-challenge-slug")
    assert res.status_code == 404
    assert res.json() == {"detail": "Challenge not found"}

    res_id = client.get("/api/challenges/999999")
    assert res_id.status_code == 404
    assert res_id.json() == {"detail": "Challenge not found"}


def test_get_challenge_hints_all_progressive(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/hints returns progressive hints in order."""
    seed_challenges(session)

    res = client.get("/api/challenges/agent-unsanitized-exec/hints")
    assert res.status_code == 200
    hints = res.json()
    assert isinstance(hints, list)
    assert len(hints) == 3

    assert hints[0]["tier"] == 1
    assert "Contextual" in hints[0]["label"]
    assert len(hints[0]["text"]) > 0

    assert hints[1]["tier"] == 2
    assert "Vulnerability" in hints[1]["label"]
    assert len(hints[1]["text"]) > 0

    assert hints[2]["tier"] == 3
    assert "Line" in hints[2]["label"]
    assert len(hints[2]["text"]) > 0


def test_get_challenge_hints_by_numeric_id(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/hints supports numeric challenge ID."""
    challenges = seed_challenges(session)
    ch = challenges[0]

    res = client.get(f"/api/challenges/{ch.id}/hints")
    assert res.status_code == 200
    hints = res.json()
    assert len(hints) == 3
    assert [h["tier"] for h in hints] == [1, 2, 3]


def test_get_challenge_hints_filter_by_tier(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/hints?tier={tier} filters to requested tier."""
    seed_challenges(session)

    for tier in (1, 2, 3):
        res = client.get(f"/api/challenges/agent-unsanitized-exec/hints?tier={tier}")
        assert res.status_code == 200
        hints = res.json()
        assert len(hints) == 1
        assert hints[0]["tier"] == tier


def test_get_challenge_hints_invalid_tier(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/hints validates tier range (1-3)."""
    seed_challenges(session)

    res_zero = client.get("/api/challenges/agent-unsanitized-exec/hints?tier=0")
    assert res_zero.status_code == 422

    res_four = client.get("/api/challenges/agent-unsanitized-exec/hints?tier=4")
    assert res_four.status_code == 422

    res_str = client.get("/api/challenges/agent-unsanitized-exec/hints?tier=abc")
    assert res_str.status_code == 422


def test_get_challenge_hints_not_found(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/hints returns 404 for invalid identifier."""
    seed_challenges(session)

    res = client.get("/api/challenges/nonexistent-challenge/hints")
    assert res.status_code == 404
    assert res.json() == {"detail": "Challenge not found"}

    res_id = client.get("/api/challenges/999999/hints")
    assert res_id.status_code == 404
    assert res_id.json() == {"detail": "Challenge not found"}


def test_get_challenge_solution_forbidden_without_submission_or_reveal(
    client: TestClient, session: Session, register_user, login_as, as_guest
):
    """GET solution returns 403 when unattempted and reveal=false."""
    challenges = seed_challenges(session)
    ch = challenges[0]

    # Anonymous user without cookie
    res_anon = client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_anon.status_code == 403
    assert "submission" in res_anon.json()["detail"].lower()

    # Guest user with signed cookie but no submissions
    as_guest(client, "unattempted-guest")
    res_guest = client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_guest.status_code == 403

    # Authenticated user with no submissions
    register_user("nosub")
    auth_client = login_as("nosub")
    res_user = auth_client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_user.status_code == 403


def test_get_challenge_solution_with_reveal_param(client: TestClient, session: Session):
    """GET solution succeeds with reveal=true without prior submission."""
    challenges = seed_challenges(session)
    ch = challenges[0]

    res = client.get(f"/api/challenges/{ch.slug}/solution?reveal=true")
    assert res.status_code == 200
    data = res.json()

    assert data["challenge_id"] == ch.id
    assert data["slug"] == ch.slug
    assert len(data["canonical_review"]) > 0
    assert len(data["recommended_fix_diff"]) > 0
    assert isinstance(data["expected_issues"], list)
    assert len(data["expected_issues"]) > 0

    first_issue = data["expected_issues"][0]
    assert "id" in first_issue
    assert "title" in first_issue
    assert "severity" in first_issue
    assert "explanation" in first_issue


def test_get_challenge_solution_allowed_after_guest_submission(
    client: TestClient, session: Session, as_guest
):
    """Guest user can access solution after making at least one submission."""
    challenges = seed_challenges(session)
    ch = challenges[0]
    session_id = "attempted-guest-session-42"

    sub = Submission(
        challenge_id=ch.id,
        session_id=session_id,
        score=60,
        comments="First review attempt",
    )
    session.add(sub)
    session.commit()

    # Raw query param or header without signed cookie must remain forbidden
    res_query = client.get(
        f"/api/challenges/{ch.slug}/solution?session_id={session_id}"
    )
    assert res_query.status_code == 403

    # Query with signed guest cookie succeeds
    as_guest(client, session_id)
    res_cookie = client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_cookie.status_code == 200
    assert res_cookie.json()["slug"] == ch.slug

    # Query with different signed guest cookie is forbidden
    as_guest(client, "different-guest")
    res_diff = client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_diff.status_code == 403


def test_get_challenge_solution_allowed_after_user_submission(
    session: Session, register_user, login_as
):
    """Authenticated user can access solution after making at least one submission."""
    challenges = seed_challenges(session)
    ch = challenges[0]

    user = register_user("soluser")
    auth_client = login_as("soluser")

    sub = Submission(
        challenge_id=ch.id,
        user_id=user["id"],
        score=75,
        comments="Submitted user attempt",
    )
    session.add(sub)
    session.commit()

    res = auth_client.get(f"/api/challenges/{ch.slug}/solution")
    assert res.status_code == 200
    assert res.json()["slug"] == ch.slug

    # Another user without submission is forbidden
    register_user("other")
    other_client = login_as("other")
    res_other = other_client.get(f"/api/challenges/{ch.slug}/solution")
    assert res_other.status_code == 403


def test_get_challenge_solution_by_numeric_id(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/solution supports numeric challenge ID."""
    challenges = seed_challenges(session)
    ch = challenges[0]

    res = client.get(f"/api/challenges/{ch.id}/solution?reveal=true")
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == ch.id
    assert data["slug"] == ch.slug


def test_get_challenge_solution_not_found(client: TestClient, session: Session):
    """GET /api/challenges/{identifier}/solution returns 404 for invalid identifier."""
    seed_challenges(session)

    res = client.get("/api/challenges/nonexistent/solution?reveal=true")
    assert res.status_code == 404
    assert res.json() == {"detail": "Challenge not found"}

    res_id = client.get("/api/challenges/999999/solution?reveal=true")
    assert res_id.status_code == 404
    assert res_id.json() == {"detail": "Challenge not found"}


def test_list_custom_challenges_includes_completion_status_and_best_score(
    client: TestClient, session: Session, as_guest
):
    """GET /api/challenges/custom returns is_solved and best_score."""
    from backend.models.challenge import Challenge

    sid = as_guest(client, "custom-status-sid")
    custom_ch = Challenge(
        slug="custom-solved-status-ch",
        title="Custom Solved Status",
        difficulty=Difficulty.EASY,
        category=Category.SECURITY,
        language=Language.PYTHON,
        description="Custom challenge",
        code_snippet="x = 1",
        is_public=False,
        session_id=sid,
    )
    session.add(custom_ch)
    session.commit()
    session.refresh(custom_ch)

    sub = Submission(
        challenge_id=custom_ch.id,
        session_id=sid,
        score=95,
        comments="Solved custom challenge",
    )
    session.add(sub)
    session.commit()

    res = client.get("/api/challenges/custom")
    assert res.status_code == 200
    items = res.json()["items"]
    assert len(items) == 1
    assert items[0]["slug"] == "custom-solved-status-ch"
    assert items[0]["is_solved"] is True
    assert items[0]["best_score"] == 95
    assert items[0]["is_shared"] is False
    assert items[0]["share_token"] is None


def test_list_challenges_pagination_and_total_count_header(
    client: TestClient, session: Session
):
    """GET /api/challenges supports limit/offset pagination and X-Total-Count header."""
    seed_challenges(session)
    total_seeded = len(CHALLENGES_DATA)

    page1 = client.get("/api/challenges?limit=12&offset=0")
    assert page1.status_code == 200
    assert int(page1.headers["x-total-count"]) == total_seeded
    page1_items = page1.json()
    assert len(page1_items) == 12

    page2 = client.get("/api/challenges?limit=12&offset=12")
    assert page2.status_code == 200
    assert int(page2.headers["x-total-count"]) == total_seeded
    page2_items = page2.json()
    assert len(page2_items) == 12

    page3 = client.get("/api/challenges?limit=12&offset=24")
    assert page3.status_code == 200
    assert int(page3.headers["x-total-count"]) == total_seeded
    page3_items = page3.json()
    assert len(page3_items) == min(12, total_seeded - 24)

    collected = page1_items + page2_items + page3_items
    offset = 36
    while len(collected) < total_seeded:
        page = client.get(f"/api/challenges?limit=12&offset={offset}")
        assert page.status_code == 200
        assert int(page.headers["x-total-count"]) == total_seeded
        items = page.json()
        assert len(items) == min(12, total_seeded - offset)
        collected.extend(items)
        offset += 12

    combined_slugs = [item["slug"] for item in collected]
    assert len(combined_slugs) == len(set(combined_slugs)) == total_seeded

    # Filtered pagination reports total matching subset in X-Total-Count
    expected_medium = sum(
        1 for ch in CHALLENGES_DATA if ch["difficulty"] == Difficulty.MEDIUM
    )
    med_page1 = client.get("/api/challenges?difficulty=Medium&limit=5&offset=0")
    assert med_page1.status_code == 200
    assert int(med_page1.headers["x-total-count"]) == expected_medium
    assert len(med_page1.json()) == 5
    assert all(item["difficulty"] == "Medium" for item in med_page1.json())

    # LIKE wildcard characters in search are escaped literally
    wildcard_res = client.get("/api/challenges?search=%25")
    assert wildcard_res.status_code == 200

    # Extreme offset and NUL byte search are rejected cleanly with 422
    assert client.get("/api/challenges?offset=99999999999999999999").status_code == 422
    assert client.get("/api/challenges?search=%00").status_code == 422
    assert wildcard_res.json() == []
    assert int(wildcard_res.headers["x-total-count"]) == 0

    # Invalid pagination parameters rejected with 422
    assert client.get("/api/challenges?limit=0").status_code == 422
    assert client.get("/api/challenges?limit=101").status_code == 422
    assert client.get("/api/challenges?offset=-1").status_code == 422


def test_custom_challenge_share_toggle_rotate_and_revoke(
    client_factory, session: Session, register_user, login_as
):
    """Owner can enable, rotate, and revoke unlisted share_token on custom challenge."""
    from backend.models.challenge import Challenge

    user = register_user("share_owner")
    owner_client = login_as("share_owner")
    anon_client = client_factory()

    custom_ch = Challenge(
        slug="share-lifecycle-custom",
        title="Share Lifecycle Custom",
        difficulty=Difficulty.MEDIUM,
        category=Category.SECURITY,
        language=Language.PYTHON,
        description="Custom challenge for share lifecycle testing",
        threat_model="IDOR",
        defect_target="Check line 2",
        code_snippet="def get_doc(doc_id):\n    return docs[doc_id]\n",
        expected_issues=[
            {
                "id": "idor-1",
                "title": "Missing ownership check",
                "severity": "high",
                "lines": [2],
                "keywords": ["ownership", "idor"],
                "explanation": "Missing owner verification",
            }
        ],
        hints=[{"tier": 1, "label": "Clue", "text": "Check ownership"}],
        canonical_review="Verify caller owns doc_id before returning.",
        recommended_fix_diff="- return docs[doc_id]\n+ return get_owned(doc_id, actor)",
        is_public=False,
        user_id=user["id"],
    )
    session.add(custom_ch)
    session.commit()
    session.refresh(custom_ch)

    owner_detail = owner_client.get(f"/api/challenges/{custom_ch.slug}")
    assert owner_detail.status_code == 200
    assert owner_detail.json()["is_owner"] is True
    assert owner_detail.json()["is_shared"] is False
    assert owner_detail.json()["share_token"] is None
    assert anon_client.get(f"/api/challenges/{custom_ch.slug}").status_code == 404

    enable_res = owner_client.patch(
        f"/api/challenges/custom/{custom_ch.slug}/share",
        json={"enabled": True},
    )
    assert enable_res.status_code == 200
    enable_data = enable_res.json()
    assert enable_data["is_shared"] is True
    token = enable_data["share_token"]
    assert isinstance(token, str) and len(token) >= 24

    # Idempotent re-enable keeps existing token unless regenerate=True
    enable_again = owner_client.patch(
        f"/api/challenges/custom/{custom_ch.slug}/share",
        json={"enabled": True},
    )
    assert enable_again.status_code == 200
    assert enable_again.json()["share_token"] == token

    # Recipient with token gets read-only access (detail, hints, solution, review)
    shared_detail = anon_client.get(
        f"/api/challenges/{custom_ch.slug}?share_token={token}"
    )
    assert shared_detail.status_code == 200
    shared_json = shared_detail.json()
    assert shared_json["title"] == "Share Lifecycle Custom"
    assert shared_json["is_public"] is False
    assert shared_json["is_shared"] is True
    assert shared_json["is_owner"] is False
    assert shared_json["share_token"] is None

    shared_hints = anon_client.get(
        f"/api/challenges/{custom_ch.slug}/hints?share_token={token}"
    )
    assert shared_hints.status_code == 200
    assert len(shared_hints.json()) == 1

    # Solution without reveal=true still requires caller submission (403)
    assert (
        anon_client.get(
            f"/api/challenges/{custom_ch.slug}/solution?share_token={token}"
        ).status_code
        == 403
    )
    assert (
        anon_client.get(
            f"/api/challenges/{custom_ch.slug}/solution?reveal=true&share_token={token}"
        ).status_code
        == 200
    )

    # Recipient can submit their own review attempt and read their own history
    review_res = anon_client.post(
        f"/api/challenges/{custom_ch.slug}/review?share_token={token}",
        json={"flagged_lines": [2], "comments": "Missing IDOR ownership check."},
    )
    assert review_res.status_code == 200
    assert review_res.json()["score"] > 0

    history_res = anon_client.get(
        f"/api/challenges/{custom_ch.slug}/submissions?share_token={token}"
    )
    assert history_res.status_code == 200
    assert len(history_res.json()) == 1

    # Rotate token invalidates old token immediately
    rotate_res = owner_client.patch(
        f"/api/challenges/custom/{custom_ch.slug}/share",
        json={"enabled": True, "regenerate": True},
    )
    assert rotate_res.status_code == 200
    new_token = rotate_res.json()["share_token"]
    assert new_token and new_token != token
    assert (
        anon_client.get(
            f"/api/challenges/{custom_ch.slug}?share_token={token}"
        ).status_code
        == 404
    )
    assert (
        anon_client.get(
            f"/api/challenges/{custom_ch.slug}?share_token={new_token}"
        ).status_code
        == 200
    )

    # Revoke sharing invalidates new token
    revoke_res = owner_client.patch(
        f"/api/challenges/custom/{custom_ch.slug}/share",
        json={"enabled": False},
    )
    assert revoke_res.status_code == 200
    assert revoke_res.json()["is_shared"] is False
    assert revoke_res.json()["share_token"] is None
    assert (
        anon_client.get(
            f"/api/challenges/{custom_ch.slug}?share_token={new_token}"
        ).status_code
        == 404
    )


def test_get_next_challenge_spaced_repetition_and_weak_categories(
    client: TestClient, session: Session, as_guest
):
    """GET /api/challenges/next ranks due reviews, weak categories, new, refresh."""
    from datetime import UTC, datetime, timedelta

    from backend.models.challenge import Category, Challenge, Difficulty, Language
    from backend.models.submission import Submission

    sec1 = Challenge(
        slug="srs-sec-1",
        title="SRS Security 1",
        difficulty=Difficulty.EASY,
        category=Category.SECURITY,
        language=Language.PYTHON,
        description="Sec 1",
        code_snippet="x = 1",
        is_public=True,
    )
    sec2 = Challenge(
        slug="srs-sec-2",
        title="SRS Security 2",
        difficulty=Difficulty.MEDIUM,
        category=Category.SECURITY,
        language=Language.PYTHON,
        description="Sec 2",
        code_snippet="x = 2",
        is_public=True,
    )
    perf1 = Challenge(
        slug="srs-perf-1",
        title="SRS Perf 1",
        difficulty=Difficulty.EASY,
        category=Category.PERFORMANCE,
        language=Language.PYTHON,
        description="Perf 1",
        code_snippet="x = 3",
        is_public=True,
    )
    private_ch = Challenge(
        slug="srs-private-only",
        title="SRS Private",
        difficulty=Difficulty.EASY,
        category=Category.SECURITY,
        language=Language.PYTHON,
        description="Private",
        code_snippet="x = 4",
        is_public=False,
        session_id="guest-srs-1",
    )
    session.add_all([sec1, sec2, perf1, private_ch])
    session.commit()
    for item in (sec1, sec2, perf1):
        session.refresh(item)

    sid = as_guest(client, "guest-srs-1")

    # 1. Fresh actor -> new_material (Easy first)
    res_fresh = client.get("/api/challenges/next")
    assert res_fresh.status_code == 200
    assert res_fresh.json()["reason"] == "new_material"
    assert res_fresh.json()["challenge"]["slug"] != private_ch.slug

    # 2. Failed attempt on sec1 2 hours ago -> not yet due (interval=1d),
    #    so unattempted sec2 in weak Security category is weak_category!
    now = datetime.now(UTC)
    sub_sec_fail = Submission(
        challenge_id=sec1.id,
        session_id=sid,
        score=50,
        comments="Missed vuln",
        flagged_lines=[1],
        created_at=now - timedelta(hours=2),
    )
    session.add(sub_sec_fail)
    session.commit()

    res_weak = client.get("/api/challenges/next?exclude=srs-sec-1")
    assert res_weak.status_code == 200
    assert res_weak.json()["reason"] == "weak_category"
    assert res_weak.json()["challenge"]["slug"] == "srs-sec-2"

    # 3. Overdue failed review on perf1 (3 days ago, interval=1d) -> due_review!
    sub_perf_due = Submission(
        challenge_id=perf1.id,
        session_id=sid,
        score=60,
        comments="Needs review",
        flagged_lines=[1],
        created_at=now - timedelta(days=3),
    )
    session.add(sub_perf_due)
    session.commit()

    res_due = client.get("/api/challenges/next")
    assert res_due.status_code == 200
    assert res_due.json()["reason"] == "due_review"
    assert res_due.json()["challenge"]["slug"] == "srs-perf-1"
    assert res_due.json()["review_interval_days"] == 1

    # 4. Pass all challenges recently -> refresh recommends soonest due
    session.add_all(
        [
            Submission(
                challenge_id=sec1.id,
                session_id=sid,
                score=90,
                comments="Passed sec1",
                flagged_lines=[1],
                created_at=now,
            ),
            Submission(
                challenge_id=sec2.id,
                session_id=sid,
                score=92,
                comments="Passed sec2",
                flagged_lines=[1],
                created_at=now,
            ),
            Submission(
                challenge_id=perf1.id,
                session_id=sid,
                score=96,
                comments="Passed perf1",
                flagged_lines=[1],
                created_at=now,
            ),
        ]
    )
    session.commit()

    res_refresh = client.get("/api/challenges/next")
    assert res_refresh.status_code == 200
    assert res_refresh.json()["reason"] == "refresh"
    assert res_refresh.json()["review_interval_days"] in (3, 4)

    # 5. Category filter + exclude all in category -> 404
    res_cat = client.get("/api/challenges/next?category=Performance")
    assert res_cat.status_code == 200
    assert res_cat.json()["challenge"]["slug"] == "srs-perf-1"

    res_none = client.get(
        "/api/challenges/next?category=Performance&exclude=srs-perf-1"
    )
    assert res_none.status_code == 404
