"""SSO sign-in (US-009): /auth/login, /auth/callback, /me and protected endpoints.

Covers AC-016 (a valid corporate identity signs in through OIDC and gains access) and
AC-017 (an unauthenticated caller is refused access to chat and document data).
"""

from fastapi.testclient import TestClient


def test_tc006_successful_oidc_sign_in_grants_access(client: TestClient) -> None:
    login_response = client.get("/auth/login", follow_redirects=False)

    assert login_response.status_code == 307
    assert login_response.headers.get("location")

    callback_response = client.get("/auth/callback", params={"code": "valid-code-001"})

    assert callback_response.status_code == 200
    token = callback_response.json()["token"]
    assert token

    me_response = client.get("/me", headers={"Authorization": f"Bearer {token}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "maria.lopez@acmecorp.com"


def test_tc008_expired_authorization_code_is_rejected(client: TestClient) -> None:
    response = client.get("/auth/callback", params={"code": "expired-code-999"})

    assert response.status_code == 401
    assert "token" not in response.json()


def test_tc010_unauthenticated_call_to_list_conversations_is_rejected(client: TestClient) -> None:
    response = client.get("/chat/conversations")

    assert response.status_code == 401


def test_tc012_unauthenticated_call_to_list_documents_is_rejected(client: TestClient) -> None:
    response = client.get("/documents")

    assert response.status_code == 401


def test_tc014_revoked_session_token_can_no_longer_access_chat_data(client: TestClient) -> None:
    callback_response = client.get("/auth/callback", params={"code": "valid-code-001"})
    assert callback_response.status_code == 200
    token = callback_response.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    logout_response = client.post("/auth/logout", headers=headers)
    assert logout_response.status_code == 204

    response = client.get("/chat/conversations", headers=headers)

    assert response.status_code == 401
