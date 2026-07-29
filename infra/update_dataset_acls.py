#!/usr/bin/env python3
import json
import subprocess

PROJECT_ID = "firstargolisproject-338816"

dataset_sa_map = {
    "NBA_stats": "nba-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com",
    "portland_fans_bronze": "fan-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com",
}

for dataset_id, sa_email in dataset_sa_map.items():
    print(f"Updating dataset ACL for {dataset_id} -> {sa_email}...")
    
    # 1. Fetch current dataset JSON
    cmd_show = ["bq", "show", "--format=prettyjson", f"{PROJECT_ID}:{dataset_id}"]
    res = subprocess.run(cmd_show, capture_output=True, text=True, check=True)
    dataset_info = json.loads(res.stdout)

    access_list = dataset_info.get("access", [])
    
    # Check if SA is already in access list
    already_added = any(
        entry.get("userByEmail") == sa_email for entry in access_list
    )

    if not already_added:
        access_list.append({
            "role": "READER",
            "userByEmail": sa_email
        })
        
        # Save updated dataset definition
        patch_data = {"access": access_list}
        patch_file = f"/tmp/{dataset_id}_patch.json"
        with open(patch_file, "w") as f:
            json.dump(patch_data, f, indent=2)
            
        cmd_update = [
            "bq", "update",
            "--source", patch_file,
            f"{PROJECT_ID}:{dataset_id}"
        ]
        subprocess.run(cmd_update, check=True)
        print(f"Successfully updated dataset ACL for {dataset_id}.")
    else:
        print(f"Service account {sa_email} is already present in dataset ACL for {dataset_id}.")

print("All dataset ACL updates complete.")
