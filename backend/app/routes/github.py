import requests

from fastapi import APIRouter, HTTPException

router = APIRouter()

GITHUB_REPO = "Aishwarya844101/OpsFlow-Autonomous-PR-Bug-Triage-Agent"


@router.get("/github/issues")
def get_github_issues():

    url = f"https://api.github.com/repos/{GITHUB_REPO}/issues"

    try:
        response = requests.get(url, timeout=15)

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail="Unable to fetch GitHub issues."
            )

        issues = response.json()

        return [
            {
                "id": issue["id"],
                "number": issue["number"],
                "title": issue["title"],
                "description": issue["body"],
                "state": issue["state"],
                "url": issue["html_url"]
            }
            for issue in issues
            if "pull_request" not in issue
        ]

    except requests.RequestException:
        raise HTTPException(
            status_code=500,
            detail="GitHub connection failed."
        )