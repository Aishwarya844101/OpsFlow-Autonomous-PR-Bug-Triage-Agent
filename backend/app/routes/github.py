import requests
from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from fastapi import Depends
from app.config.database import get_db
from app.models.approval import Approval

from app.services.github_service import (
    create_github_branch,
    commit_patch_to_branch,
    create_draft_pull_request
)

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

@router.post("/github/create-draft-pr/{approval_id}")
def create_draft_pr(approval_id: int, db: Session = Depends(get_db)):

    approval = db.query(Approval).filter(
        Approval.id == approval_id
    ).first()

    if not approval:
        raise HTTPException(status_code=404, detail="Approval not found")

    if approval.status != "Approved":
        raise HTTPException(
            status_code=400,
            detail="Only approved patches can create a Draft PR"
        )

    try:
        branch_name = (
            f"opsflow/bug-{approval.bug_id}-approval-{approval.id}"
        )

        create_github_branch(branch_name)

        commit_patch_to_branch(
            branch_name,
            approval.bug_id,
            approval.patch
        )

        pr_data = create_draft_pull_request(
            branch_name,
            approval.bug_id
        )

        return {
            "message": "Draft Pull Request created successfully!",
            "approval_id": approval.id,
            "branch": branch_name,
            **pr_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))